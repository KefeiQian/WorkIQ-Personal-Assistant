import asyncio
import json
import logging
from contextlib import AsyncExitStack

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

logger = logging.getLogger(__name__)


class WorkIQClient:
    """Manages a persistent MCP connection to the WorkIQ server."""

    def __init__(self):
        self._session: ClientSession | None = None
        self._exit_stack: AsyncExitStack | None = None
        self._connected = False
        self._lock = asyncio.Lock()

    @property
    def connected(self) -> bool:
        return self._connected

    async def connect(self) -> None:
        """Spawn WorkIQ MCP subprocess and establish connection."""
        if self._connected:
            return

        server_params = StdioServerParameters(
            command="npx",
            args=["-y", "@microsoft/workiq@latest", "mcp"],
        )

        self._exit_stack = AsyncExitStack()
        try:
            transport = await self._exit_stack.enter_async_context(
                stdio_client(server_params)
            )
            read, write = transport
            self._session = await self._exit_stack.enter_async_context(
                ClientSession(read, write)
            )
            await self._session.initialize()
            self._connected = True
            logger.info("Connected to WorkIQ MCP server")

            # List available tools for debugging
            tools = await self._session.list_tools()
            tool_names = [t.name for t in tools.tools]
            logger.info(f"Available MCP tools: {tool_names}")
        except Exception as e:
            logger.error(f"Failed to connect to WorkIQ MCP: {e}")
            await self._cleanup()
            raise

    async def disconnect(self) -> None:
        """Close the MCP connection."""
        await self._cleanup()
        logger.info("Disconnected from WorkIQ MCP server")

    async def _cleanup(self) -> None:
        """Clean up resources."""
        self._connected = False
        self._session = None
        if self._exit_stack:
            try:
                await self._exit_stack.aclose()
            except Exception:
                pass
            self._exit_stack = None

    async def _reconnect(self) -> None:
        """Reconnect with exponential backoff."""
        await self._cleanup()
        for attempt in range(3):
            wait_time = 2 ** attempt
            logger.info(f"Reconnection attempt {attempt + 1}/3 in {wait_time}s...")
            await asyncio.sleep(wait_time)
            try:
                await self.connect()
                return
            except Exception as e:
                logger.warning(f"Reconnection attempt {attempt + 1} failed: {e}")
        raise ConnectionError("Failed to reconnect to WorkIQ MCP after 3 attempts")

    @staticmethod
    def _extract_response(result) -> str:
        """Extract the human-readable response text from an MCP tool result.

        The WorkIQ MCP tool may return a JSON string with a 'response' key
        (e.g. {"response": "...", "conversationId": "..."}).  We unwrap that
        so the caller gets plain text instead of raw JSON.
        """
        if not result.content:
            return "No response from WorkIQ."

        parts: list[str] = []
        for block in result.content:
            if hasattr(block, "text"):
                text = block.text
                try:
                    parsed = json.loads(text)
                    if isinstance(parsed, dict) and "response" in parsed:
                        text = parsed["response"]
                except (json.JSONDecodeError, TypeError):
                    pass
                parts.append(text)

        return "\n".join(parts) if parts else "No response from WorkIQ."

    async def ask(self, question: str) -> str:
        """Send a question to WorkIQ and return the response."""
        async with self._lock:
            if not self._connected or not self._session:
                await self._reconnect()

            try:
                result = await asyncio.wait_for(
                    self._session.call_tool("ask_work_iq", {"question": question}),
                    timeout=300.0,
                )
                return self._extract_response(result)
            except asyncio.TimeoutError:
                logger.error("WorkIQ request timed out after 30s")
                raise TimeoutError("WorkIQ is taking too long to respond. Please try again.")
            except Exception as e:
                logger.error(f"WorkIQ request failed: {e}")
                self._connected = False
                try:
                    await self._reconnect()
                    # Retry once after reconnect
                    result = await asyncio.wait_for(
                        self._session.call_tool("ask_work_iq", {"question": question}),
                        timeout=300.0,
                    )
                    return self._extract_response(result)
                except Exception as retry_err:
                    raise ConnectionError(f"WorkIQ request failed after reconnect: {retry_err}")


# Singleton instance
workiq_client = WorkIQClient()
