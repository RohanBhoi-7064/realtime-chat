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

// Track connected users and messages history in memory
const users = {};
const messageHistory = [];

const getRoomUsers = (room) => {
  return Object.values(users)
    .filter((u) => u.room === room)
    .map((u) => u.username);
};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Handle room joining
  socket.on('join_room', (data) => {
    const { username, room, previousRoom } = data;
    
    // Leave previous room if any
    if (previousRoom) {
      socket.leave(previousRoom);
    }
    
    // Join new room
    socket.join(room);
    
    // Track user state
    users[socket.id] = { username, room };
    
    // Load room message history
    const roomHistory = messageHistory.filter((msg) => msg.room === room);
    socket.emit('load_history', roomHistory);
    
    // Broadcast updated users list
    if (previousRoom) {
      io.to(previousRoom).emit('room_users', getRoomUsers(previousRoom));
    }
    io.to(room).emit('room_users', getRoomUsers(room));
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
    
    // Save to history
    messageHistory.push(formattedMessage);
    if (messageHistory.length > 200) {
      messageHistory.shift(); // Keep logs capped
    }
    
    io.to(room).emit('receive_message', formattedMessage);
  });

  // Handle typing status
  socket.on('typing', (data) => {
    const { room, username, isTyping } = data;
    socket.to(room).emit('user_typing', { username, isTyping });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
    const user = users[socket.id];
    if (user) {
      const { room } = user;
      delete users[socket.id];
      io.to(room).emit('room_users', getRoomUsers(room));
    }
  });
});

server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
