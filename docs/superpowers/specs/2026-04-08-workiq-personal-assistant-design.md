# WorkIQ Personal Assistant — Design Spec

## Overview

A personal assistant web application for querying Microsoft 365 data (emails, meetings, documents, Teams messages) through a conversational chat interface. The app consists of a React frontend and a Python FastAPI backend that communicates with the WorkIQ MCP server.

**Scope:** Single-user, localhost-only tool. No authentication. Purely M365 data queries via WorkIQ.

## Architecture

```
┌──────────────────┐     HTTP/JSON      ┌──────────────────┐    stdio/MCP     ┌──────────────┐
│  React Frontend  │ ←────────────────→ │  FastAPI Backend  │ ←─────────────→ │  WorkIQ MCP  │
│  (Vite+Tailwind) │    POST /chat      │   (Python 3.11+)  │   JSON-RPC      │  (npx)       │
│  localhost:5173   │                    │   localhost:8000   │                 │              │
└──────────────────┘                    └──────────────────┘                 └──────────────┘
                                              │
                                         ┌────┴────┐
                                         │ SQLite  │
                                         │  (chat  │
                                         │ history)│
                                         └─────────┘
```

- **Frontend** serves on `localhost:5173` (Vite dev server)
- **Backend** serves on `localhost:8000` (FastAPI/Uvicorn)
- **WorkIQ MCP** spawned as a subprocess by the backend, communicating via stdio JSON-RPC
- **SQLite** database for persistent chat history

## Backend Design

### Technology Stack

- Python 3.11+
- FastAPI + Uvicorn
- `mcp` Python SDK for MCP client communication
- SQLAlchemy + aiosqlite for async SQLite access
- Pydantic for request/response models

### MCP Client

The backend maintains a **persistent MCP connection** to WorkIQ:

- Spawns `npx -y @microsoft/workiq mcp` as a subprocess at startup
- Communicates via stdio using the `mcp` Python SDK
- Calls the `ask_work_iq` tool with the user's natural language question
- Auto-reconnects with exponential backoff on connection loss (3 retries)
- Calls `accept_eula` tool on first startup if needed

### API Endpoints

#### `POST /api/chat`
Main endpoint. Sends a user message and returns the AI response.

**Request:**
```json
{
  "conversation_id": "uuid (optional — creates new if omitted)",
  "message": "What meetings do I have today?"
}
```

**Response:**
```json
{
  "conversation_id": "uuid",
  "response": "You have 3 meetings scheduled...",
  "timestamp": "2026-04-08T10:00:00Z"
}
```

#### `GET /api/conversations`
List all conversations for the sidebar, ordered by most recent.

**Response:**
```json
[
  {
    "id": "uuid",
    "title": "What meetings do I have today?",
    "created_at": "2026-04-08T09:00:00Z",
    "updated_at": "2026-04-08T10:00:00Z"
  }
]
```

#### `GET /api/conversations/{id}`
Get all messages for a specific conversation.

**Response:**
```json
{
  "id": "uuid",
  "title": "What meetings do I have today?",
  "messages": [
    { "id": "uuid", "role": "user", "content": "What meetings do I have today?", "timestamp": "..." },
    { "id": "uuid", "role": "assistant", "content": "You have 3 meetings...", "timestamp": "..." }
  ]
}
```

#### `DELETE /api/conversations/{id}`
Delete a conversation and all its messages.

#### `POST /api/conversations`
Create a new empty conversation.

### Database Schema

**conversations:**
| Column     | Type     | Notes                            |
|------------|----------|----------------------------------|
| id         | UUID     | Primary key                      |
| title      | TEXT     | First 100 chars of first user message, trimmed |
| created_at | DATETIME | Auto-set                         |
| updated_at | DATETIME | Auto-updated                     |

**messages:**
| Column          | Type     | Notes                          |
|-----------------|----------|--------------------------------|
| id              | UUID     | Primary key                    |
| conversation_id | UUID     | Foreign key → conversations.id |
| role            | TEXT     | "user" or "assistant"          |
| content         | TEXT     | Message text (markdown)        |
| timestamp       | DATETIME | Auto-set                       |

### Project Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app, startup/shutdown
│   ├── routers/
│   │   ├── __init__.py
│   │   └── chat.py          # Chat and conversation endpoints
│   ├── services/
│   │   ├── __init__.py
│   │   └── mcp_client.py    # WorkIQ MCP client manager
│   ├── models/
│   │   ├── __init__.py
│   │   └── database.py      # SQLAlchemy models + engine
│   └── schemas/
│       ├── __init__.py
│       └── chat.py          # Pydantic request/response models
├── requirements.txt
└── README.md
```

## Frontend Design

### Technology Stack

- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS (styling)
- `react-markdown` + `remark-gfm` (markdown rendering)
- React Context API (state management)

### Components

| Component         | Purpose                                                    |
|-------------------|------------------------------------------------------------|
| `App`             | Root layout — sidebar + main chat area                     |
| `Sidebar`         | Conversation list, new chat button, user avatar            |
| `ChatView`        | Messages list + input area for the active conversation     |
| `MessageBubble`   | Single message — user (right-aligned) or AI (left+avatar)  |
| `MarkdownRenderer`| Renders assistant markdown with code blocks, lists, etc.   |
| `InputBar`        | Textarea + send button + suggestion chips                  |
| `LoadingIndicator`| Typing animation while waiting for AI response             |

### Visual Design

- **Theme:** Dark mode with deep navy/purple background (#0a0a0f → #0d0d14)
- **Accent:** Purple gradient (indigo-500 → violet-500)
- **Layout:** Fixed sidebar (280px) + flexible main chat area
- **Messages:** User messages right-aligned with subtle background. AI messages left-aligned with avatar.
- **Cards:** Structured data (meetings, emails) rendered as styled cards within the message
- **Input:** Bottom-fixed textarea with suggestion chips above, send button inside
- **Typography:** System font stack, 14px base, 1.5–1.7 line height

### Project Structure

```
frontend/
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css              # Tailwind imports + custom dark theme
│   ├── components/
│   │   ├── Sidebar.tsx
│   │   ├── ChatView.tsx
│   │   ├── MessageBubble.tsx
│   │   ├── MarkdownRenderer.tsx
│   │   ├── InputBar.tsx
│   │   └── LoadingIndicator.tsx
│   ├── context/
│   │   └── ChatContext.tsx     # Conversations + messages state
│   ├── api/
│   │   └── client.ts          # Fetch-based API client
│   └── types/
│       └── index.ts           # TypeScript interfaces
├── package.json
├── tailwind.config.js
├── tsconfig.json
├── vite.config.ts
└── index.html
```

## Data Flow

1. User types a message in `InputBar` and presses send
2. Frontend sends `POST /api/chat` with `{ conversation_id, message }`
3. Backend receives request, saves user message to SQLite
4. Backend calls WorkIQ MCP `ask_work_iq` tool with the message text
5. WorkIQ queries Microsoft 365 and returns a text response
6. Backend saves assistant response to SQLite
7. Backend returns `{ conversation_id, response, timestamp }` to frontend
8. Frontend renders the response as markdown in `MessageBubble`
9. Sidebar updates with conversation title/timestamp

## Error Handling

| Scenario                  | Behavior                                                      |
|---------------------------|---------------------------------------------------------------|
| MCP connection lost       | Auto-reconnect with exponential backoff (3 retries max)       |
| WorkIQ timeout            | Return error after 30s: "WorkIQ is taking too long..."        |
| WorkIQ MCP not installed  | Startup error with clear message to install Node.js + workiq  |
| API request fails         | Frontend shows inline error message in chat (not toast)       |
| Invalid conversation ID   | Return 404 with descriptive message                           |
| Empty message             | Frontend validates before sending, backend returns 400        |

## Loading States

- **Sending message:** Input disabled, show typing indicator (animated dots) in chat
- **Loading conversations:** Sidebar skeleton placeholders
- **Loading chat history:** Message area skeleton placeholders

## Future Considerations (Out of Scope)

These are explicitly not part of this implementation:

- Streaming responses (WorkIQ MCP doesn't support streaming)
- Multiple users / authentication
- File uploads or attachments
- Custom AI layer on top of WorkIQ
- Mobile responsive design (desktop-first for now)
- Deployment / production hosting
