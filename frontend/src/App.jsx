import React, { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'
const ROOMS = ['General', 'Tech Support', 'Random Discussions']

function App() {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  
  // App states
  const [username, setUsername] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [currentRoom, setCurrentRoom] = useState('General')
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])
  const [roomUsers, setRoomUsers] = useState([])
  const [typingUser, setTypingUser] = useState('')

  const messagesEndRef = useRef(null)
  const typingTimeoutRef = useRef(null)

  // Establish socket connection
  useEffect(() => {
    const newSocket = io(SOCKET_URL)
    setSocket(newSocket)

    newSocket.on('connect', () => setConnected(true))
    newSocket.on('disconnect', () => setConnected(false))

    // Listen for incoming messages
    newSocket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg])
    })

    // Listen for room messages history loading
    newSocket.on('load_history', (history) => {
      setMessages(history)
    })

    // Listen for room users changes
    newSocket.on('room_users', (users) => {
      setRoomUsers(users)
    })

    // Listen for typing indicator
    newSocket.on('user_typing', (data) => {
      if (data.isTyping) {
        setTypingUser(data.username)
      } else {
        setTypingUser('')
      }
    })

    return () => newSocket.close()
  }, [])

  // Join room when login state or room changes
  useEffect(() => {
    if (socket && isLoggedIn) {
      socket.emit('join_room', {
        username,
        room: currentRoom,
        previousRoom: null
      })
    }
  }, [socket, isLoggedIn])

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleLogin = (e) => {
    e.preventDefault()
    if (username.trim()) {
      setIsLoggedIn(true)
    }
  }

  const handleRoomChange = (room) => {
    if (room === currentRoom || !socket) return
    
    const prevRoom = currentRoom
    setCurrentRoom(room)
    setMessages([])
    setRoomUsers([])
    
    socket.emit('join_room', {
      username,
      room,
      previousRoom: prevRoom
    })
  }

  const handleInputChange = (e) => {
    setMessage(e.target.value)
    if (!socket) return

    // Emit typing status
    socket.emit('typing', {
      room: currentRoom,
      username,
      isTyping: true
    })

    // Clear previous timeout
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current)

    // Set timeout to stop typing status
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('typing', {
        room: currentRoom,
        username,
        isTyping: false
      })
    }, 1500)
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!message.trim() || !socket) return

    // Stop typing immediately on send
    socket.emit('typing', {
      room: currentRoom,
      username,
      isTyping: false
    })

    socket.emit('send_message', {
      sender: username,
      text: message.trim(),
      room: currentRoom
    })
    setMessage('')
  }

  if (!isLoggedIn) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-950 text-white p-4">
        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              Join Chat
            </h1>
            <p className="text-slate-400 text-sm">
              Enter a display name to join the chatrooms
            </p>
          </div>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="text"
                placeholder="Username..."
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-sm transition-colors shadow-md shadow-indigo-600/20"
            >
              Enter Chatrooms
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur px-6 py-4 flex justify-between items-center z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-bold text-white shadow-md shadow-indigo-600/30">
            C
          </div>
          <span className="text-lg font-bold tracking-tight">SpendWise Chat</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></span>
            <span className="text-xs text-slate-400 font-medium">{connected ? 'Connected' : 'Disconnected'}</span>
          </div>
          <span className="text-xs font-semibold text-slate-300 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
            User: {username}
          </span>
        </div>
      </header>

      {/* Main Panel */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Rooms */}
        <aside className="w-64 bg-slate-900/50 border-r border-slate-900 p-4 space-y-6 flex-shrink-0 hidden md:flex flex-col">
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-2">
              Rooms
            </h2>
            <nav className="space-y-1">
              {ROOMS.map((room) => (
                <button
                  key={room}
                  onClick={() => handleRoomChange(room)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    room === currentRoom
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                  }`}
                >
                  # {room}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex-1 space-y-3 flex flex-col min-h-0">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 px-2">
              Active Users ({roomUsers.length})
            </h2>
            <ul className="space-y-1.5 overflow-y-auto flex-1 px-2">
              {roomUsers.map((user, idx) => (
                <li key={idx} className="text-xs text-slate-300 font-medium flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  {user} {user === username ? '(You)' : ''}
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Mobile Room Nav */}
          <div className="md:hidden border-b border-slate-900/60 p-3 bg-slate-900/35 flex gap-2 overflow-x-auto">
            {ROOMS.map((room) => (
              <button
                key={room}
                onClick={() => handleRoomChange(room)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${
                  room === currentRoom ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400'
                }`}
              >
                # {room}
              </button>
            ))}
          </div>

          {/* Messages Feed */}
          <main className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
            <div className="max-w-3xl mx-auto space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-20 text-slate-500 italic text-sm">
                  Welcome to #{currentRoom}! Start typing below to begin chatting.
                </div>
              ) : (
                messages.map((msg) => {
                  const isOwnMessage = msg.sender === username
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-[70%] ${isOwnMessage ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                    >
                      <span className="text-xs text-slate-500 mb-1 px-1">
                        {isOwnMessage ? 'You' : msg.sender} • {msg.timestamp}
                      </span>
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-sm shadow-md ${
                          isOwnMessage ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-900 text-slate-200 border border-slate-800 rounded-tl-none'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  )
                })
              )}
              <div ref={messagesEndRef} />
            </div>
          </main>

          {/* Typing indicator */}
          <div className="px-6 py-1 max-w-3xl w-full mx-auto text-xs text-slate-500 italic h-4">
            {typingUser && `${typingUser} is typing...`}
          </div>

          {/* Message Input Footer */}
          <footer className="border-t border-slate-900 bg-slate-950 p-4">
            <form onSubmit={handleSendMessage} className="max-w-3xl mx-auto flex gap-3">
              <input
                type="text"
                placeholder={`Message #${currentRoom}...`}
                value={message}
                onChange={handleInputChange}
                disabled={!connected}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 transition-colors placeholder-slate-500 disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={!connected}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors shadow-md shadow-indigo-600/20 disabled:opacity-50"
              >
                Send
              </button>
            </form>
          </footer>
        </div>
      </div>
    </div>
  )
}

export default App
