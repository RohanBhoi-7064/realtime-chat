# Real-Time Chat System

A real-time multi-room messaging system coordinating a Node/Express Socket.io server and a Vite-React chat client dashboard.

## Features

- **Real-Time Communication**: Bidirectional messaging using WebSocket communication protocols.
- **Multiple Rooms**: Scoped chatrooms allowing segmented group discussions (General, Tech Support, Random Discussions).
- **Active Users Feed**: List of active users inside the current room, updating on join/leave/disconnect events.
- **Typing Indicators**: Real-time feedback alerts when a user is actively composing a message.
- **Message History**: Stores recent room conversation history logs in-memory to prevent feed clears on room switching.

## Running Locally

### 1. Run Backend Server
Navigate to the backend directory, install packages, and start the node server:
```bash
cd backend
npm install
npm start
```
The socket server listens on port `5000`.

### 2. Run Frontend Client
Navigate to the frontend directory, install packages, and run the development bundle:
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your web browser.
