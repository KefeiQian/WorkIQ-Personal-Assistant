# WorkIQ Personal Assistant Vibe Coding Walk-Through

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

