# WorkIQ Personal Assistant

A chat-based personal assistant for querying your Microsoft 365 data — emails, meetings, documents, and Teams messages — powered by [WorkIQ MCP](https://github.com/microsoft/work-iq).

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-009688?logo=fastapi&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.2-06B6D4?logo=tailwindcss&logoColor=white)

## Architecture

```
React Frontend (5173) --> FastAPI Backend (8000) --> WorkIQ MCP (stdio)
                                  |
                              SQLite DB
```

| Layer       | Stack                                      |
| ----------- | ------------------------------------------ |
| Frontend    | React + TypeScript + Vite + Tailwind CSS   |
| Backend     | FastAPI + SQLAlchemy + MCP Python SDK       |
| Storage     | SQLite (chat history persistence)           |

## Prerequisites

- **Python 3.11+**
- **Node.js 18+** (includes npm / npx)

## Getting Started

### Backend

Open a terminal and run:

```powershell
cd .\backend\
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r .\requirements.txt
.\.venv\Scripts\uvicorn.exe app.main:app --reload --port 8000
```

The API server will start at **http://localhost:8000**.

### Frontend

Open a second terminal and run:

```bash
cd frontend
npm install
npm run dev
```

The app will start at **http://localhost:5173**. Open it in your browser to begin chatting.

## First Use

On first launch, the backend will spawn a WorkIQ MCP subprocess. You may need to:

1. **Accept the EULA** — `npx -y @microsoft/workiq accept-eula`
2. **Sign in** with your Microsoft account when prompted
3. **Admin consent** — if you are not a tenant admin, contact your admin to grant consent ([instructions](https://github.com/microsoft/work-iq/blob/main/ADMIN-INSTRUCTIONS.md))

## Vibe Coding Walk-Through

### 0. Environment Setup

#### 0.1 Agency Installation
```powershell
iex "& { $(irm aka.ms/InstallTool.ps1)} agency"
```

#### 0.2 Call Copilot CLI
```powershell
agency copilot
```

#### 0.3 Login in Copilot CLI
```
/login
```

### 1. Brainstorming (all commands run inside Copilot CLI)

#### 1.1 SuperPower Plugin Install

[obra/superpowers](https://github.com/obra/superpowers) — An agentic skills framework & software development methodology.

```
/plugin marketplace add obra/superpowers-marketplace

/plugin install superpowers@superpowers-marketplace
```

#### 1.2 Brainstorming

```
/superpowers:brainstorming
```

Prompt used:

> Let's design a personal assistant:
> - **Frontend:** A React web app that provides a chat interface for interacting with the AI
> - **Backend:** A Python service (FastAPI) that integrates with WorkIQ MCP: https://github.com/microsoft/work-iq
>
> **UX Direction:**
> The UI should follow a modern chat-first design similar to this reference:
> https://cdn.dribbble.com/userupload/47253797/file/7029634eeca86b014d0b9ff5101c4257.png?resize=2048x1536&vertical=center
>
> **Architecture (v1 scope):**
> - Single API endpoint
> - The frontend sends user messages to the backend
> - The backend invokes WorkIQ MCP
> - The response is returned directly to the frontend

## License

This project is licensed under the [MIT License](LICENSE).
