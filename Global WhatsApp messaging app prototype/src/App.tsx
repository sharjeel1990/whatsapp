
import React from 'react'
import { Toaster } from 'react-hot-toast'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import ChatDashboard from './pages/ChatDashboard'
import ProfileSetup from './pages/ProfileSetup'

function App() {
  return (
    <>
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
            fontSize: '14px'
          },
          success: {
            style: {
              background: '#25D366',
            },
          },
          error: {
            style: {
              background: '#ef4444',
            },
          },
        }}
      />
      
      <Router>
        <div className="h-screen bg-gray-100 overflow-hidden">
          <Routes>
            <Route path="/" element={<ChatDashboard />} />
            <Route path="/profile" element={<ProfileSetup />} />
          </Routes>
        </div>
      </Router>
    </>
  )
}

export default App
