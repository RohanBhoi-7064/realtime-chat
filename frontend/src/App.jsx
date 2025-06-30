import React, { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

function App() {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)
  
  // App states
  const [username, setUsername] = useState('')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([])

  const messagesEndRef = useRef(null)

  useEffect(() => {
    const newSocket = io(SOCKET_URL)
    setSocket(newSocket)

    newSocket.on('connect', () => setConnected(true))
    newSocket.on('disconnect', () => setConnected(false))

    // Listen for incoming messages
    newSocket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg])
    })

    return () => newSocket.close()
  }, [])

  // Auto scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleLogin = (e) => {
    e.preventDefault()
    if (username.trim()) {
      setIsLoggedIn(true)
    }
  }

  const handleSendMessage = (e) => {
    e.preventDefault()
    if (!message.trim() || !socket) return

    socket.emit('send_message', {
      sender: username,
      text: message.trim()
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
              Enter a display name to join the global chatroom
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
              Enter Chatroom
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur px-6 py-4 flex justify-between items-center">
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

      {/* Messages Feed */}
      <main className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        <div className="max-w-4xl mx-auto space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-20 text-slate-500 italic text-sm">
              Global chatroom joined. Start typing below to begin chatting!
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

      {/* Message Input Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 p-4">
        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-3">
          <input
            type="text"
            placeholder="Type message here..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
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
  )
}

export default App
