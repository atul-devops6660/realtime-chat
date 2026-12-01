# Real-time Chat Application (Multi-Container)

A full-stack real-time chat application using Docker Compose with 4 containers:

- **Frontend**: React + Vite + Socket.io-client
- **Backend**: Node.js + Express + Socket.io
- **Redis**: For online users & presence
- **PostgreSQL**: For users and message history

## Features

- User registration & login (JWT)
- Multiple chat rooms
- Real-time messaging
- Message history
- Online users list
- Typing indicators
- Modern dark UI

## How to Run

```bash
# Make sure Docker is installed
docker compose up --build
```

Then open: **http://localhost:3000**

## Project Structure

```
realtime-chat/
├── docker-compose.yml
├── backend/
│   ├── Dockerfile
│   ├── package.json
│   └── src/
└── frontend/
    ├── Dockerfile
    ├── package.json
    └── src/
```

## Default Ports

- Frontend: 3000
- Backend: 4000
- PostgreSQL: 5432
- Redis: 6379
