import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.database import Conversation, Message, get_session
from app.schemas.chat import (
    ChatRequest,
    ChatResponse,
    ConversationDetail,
    ConversationSummary,
    MessageSchema,
)
from app.services.mcp_client import workiq_client

router = APIRouter(prefix="/api")


@router.post("/chat", response_model=ChatResponse)
async def chat(req: ChatRequest, session: AsyncSession = Depends(get_session)):
    # Get or create conversation
    if req.conversation_id:
        result = await session.execute(
            select(Conversation).where(Conversation.id == req.conversation_id)
        )
        conversation = result.scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        conversation = Conversation(
            id=str(uuid.uuid4()),
            title=req.message[:100].strip(),
        )
        session.add(conversation)

    # Save user message
    user_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=conversation.id,
        role="user",
        content=req.message,
    )
    session.add(user_msg)

    # Call WorkIQ MCP
    try:
        response_text = await workiq_client.ask(req.message)
    except TimeoutError as e:
        response_text = str(e)
    except ConnectionError as e:
        response_text = f"⚠️ Unable to connect to WorkIQ: {e}"
    except Exception as e:
        response_text = f"⚠️ An error occurred: {e}"

    # Save assistant message
    now = datetime.now(timezone.utc)
    assistant_msg = Message(
        id=str(uuid.uuid4()),
        conversation_id=conversation.id,
        role="assistant",
        content=response_text,
        timestamp=now,
    )
    session.add(assistant_msg)

    # Update conversation timestamp
    conversation.updated_at = now

    await session.commit()

    return ChatResponse(
        conversation_id=conversation.id,
        response=response_text,
        timestamp=now,
    )


@router.get("/conversations", response_model=list[ConversationSummary])
async def list_conversations(session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(Conversation).order_by(Conversation.updated_at.desc())
    )
    return result.scalars().all()


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
async def get_conversation(
    conversation_id: str, session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Conversation)
        .where(Conversation.id == conversation_id)
        .options(selectinload(Conversation.messages))
    )
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation


@router.delete("/conversations/{conversation_id}")
async def delete_conversation(
    conversation_id: str, session: AsyncSession = Depends(get_session)
):
    result = await session.execute(
        select(Conversation).where(Conversation.id == conversation_id)
    )
    conversation = result.scalar_one_or_none()
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await session.delete(conversation)
    await session.commit()
    return {"detail": "Conversation deleted"}


@router.post("/conversations", response_model=ConversationSummary)
async def create_conversation(session: AsyncSession = Depends(get_session)):
    conversation = Conversation(id=str(uuid.uuid4()))
    session.add(conversation)
    await session.commit()
    await session.refresh(conversation)
    return conversation
