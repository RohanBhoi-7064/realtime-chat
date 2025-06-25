import React, { useState, useEffect } from 'react'
import { io } from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

function App() {
  const [socket, setSocket] = useState(null)
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    const newSocket = io(SOCKET_URL)
    setSocket(newSocket)

    newSocket.on('connect', () => {
      setConnected(true)
    })

    newSocket.on('disconnect', () => {
      setConnected(false)
    })

    return () => newSocket.close()
  }, [])

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white font-sans p-6">
      <div className="max-w-xl text-center space-y-4">
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
          Real-Time Chat Dashboard
        </h1>
        <p className="text-slate-400 text-lg">
          Establishing WebSocket connection status...
        </p>

        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl shadow-lg">
          {connected ? (
            <p className="text-emerald-400 font-semibold flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              Connected to Chat Server
            </p>
          ) : (
            <p className="text-rose-400 font-semibold flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse"></span>
              Disconnected
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default App
