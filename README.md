# WorkIQ Personal Assistant

A chat-based personal assistant for querying your Microsoft 365 data — emails, meetings, documents, and Teams messages — powered by [WorkIQ MCP](https://github.com/microsoft/work-iq).

## Prerequisites

- **Python 3.11+**
- **Node.js 18+** (includes npm/npx)

## Setup

### Backend

```bash
cd backend
python -m venv venv

# Windows
.\venv\Scripts\pip install -r requirements.txt

# macOS/Linux
source venv/bin/activate && pip install -r requirements.txt
```

### Frontend

```bash
cd frontend
npm install
```

## Running

Start both servers in separate terminals:

### Backend (port 8000)

```bash
cd backend

# Windows
.\venv\Scripts\uvicorn app.main:app --reload --port 8000

# macOS/Linux
source venv/bin/activate && uvicorn app.main:app --reload --port 8000
```

### Frontend (port 5173)

```bash
cd frontend
npm run dev
```

Then open **http://localhost:5173** in your browser.

## First Use

On first launch, the backend will spawn a WorkIQ MCP subprocess. You may need to:

1. Accept the WorkIQ EULA: `npx -y @microsoft/workiq accept-eula`
2. Sign in with your Microsoft account when prompted
3. If you're not a tenant admin, contact your admin to grant consent ([instructions](https://github.com/microsoft/work-iq/blob/main/ADMIN-INSTRUCTIONS.md))

## Architecture

```
React Frontend (5173) → FastAPI Backend (8000) → WorkIQ MCP (stdio)
                                ↕
                            SQLite DB
```

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI + SQLAlchemy + MCP Python SDK
- **Storage**: SQLite for chat history persistence Vibe Coding Walk-Through

## 0. Environment Setup

### 0.1 Agency Installation
iex "& { $(irm aka.ms/InstallTool.ps1)} agency"

### 0.2 call copilot cli
agency copilot

### 0.3 login in Copilot CLI
/login

## 1.Brainstorming (all the commands are run inside Copilot CLI)

### 1.1 SuperPower Plugin Install(obra/superpowers: An agentic skills framework & software development methodology that works.)https://github.com/obra/superpowers
/plugin marketplace add obra/superpowers-marketplace 

/plugin install superpowers@superpowers-marketplace

### 1.2 Brainstorming
/superpowers:brainstorming
Let’s design a personal assistant:
•	Frontend: A React web app that provides a chat interface for interacting with the AI 
•	Backend: A Python service (FastAPI) that integrates with WorkIQ MCP: https://github.com/microsoft/work-iq 
UX Direction:
The UI should follow a modern chat-first design similar to this reference:
https://cdn.dribbble.com/userupload/47253797/file/7029634eeca86b014d0b9ff5101c4257.png?resize=2048x1536&vertical=center
Architecture (v1 scope):
•	Single API endpoint 
•	The frontend sends user messages to the backend 
•	The backend invokes WorkIQ MCP 
•	The response is returned directly to the frontend

