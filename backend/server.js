const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.get('/', (req, res) => {
  res.send('Chat server is running');
});

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Handle room joining
  socket.on('join_room', (data) => {
    const { username, room, previousRoom } = data;
    
    // Leave previous room if any
    if (previousRoom) {
      socket.leave(previousRoom);
      console.log(`${username} left room: ${previousRoom}`);
    }
    
    // Join new room
    socket.join(room);
    console.log(`${username} joined room: ${room}`);
  });

  // Handle incoming message (scoped to room)
  socket.on('send_message', (data) => {
    const { sender, text, room } = data;
    const formattedMessage = {
      id: Date.now() + '-' + Math.round(Math.random() * 1e5),
      sender: sender || 'Anonymous',
      text: text,
      room: room,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    // Broadcast message to room members only
    io.to(room).emit('receive_message', formattedMessage);
  });

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
