
import React, { useState, useRef, useEffect } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { Send, Smile, Paperclip, Phone, Video, MoreVertical } from 'lucide-react'

interface Message {
  _id: string
  messageId: string
  senderId: string
  recipientId: string
  chatId: string
  content: string
  messageType: string
  timestamp: string
  status: string
  isGroupMessage: boolean
}

interface UserProfile {
  _id: string
  user_id: string
  displayName: string
  avatar: string
  status: string
  statusMessage: string
  isOnline: boolean
}

interface ChatWindowProps {
  chatId: string
  messages: Message[]
  userProfiles: UserProfile[]
  currentUserId: string
  onSendMessage: (content: string) => void
  chatInfo: {
    name: string
    avatar: string
    isOnline: boolean
    participants: string[]
  }
}

const ChatWindow: React.FC<ChatWindowProps> = ({
  chatId,
  messages,
  userProfiles,
  currentUserId,
  onSendMessage,
  chatInfo
}) => {
  const [newMessage, setNewMessage] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (newMessage.trim()) {
      onSendMessage(newMessage.trim())
      setNewMessage('')
    }
  }

  const getUserProfile = (userId: string) => {
    return userProfiles.find(p => p.user_id === userId)
  }

  const formatTime = (timestamp: string) => {
    try {
      const date = new Date(timestamp)
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return 'now'
    }
  }

  const getMessageStatus = (status: string) => {
    switch (status) {
      case 'sent':
        return '✓'
      case 'delivered':
        return '✓✓'
      case 'read':
        return '✓✓'
      default:
        return ''
    }
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="relative">
              <img
                src={chatInfo.avatar}
                alt={chatInfo.name}
                className="w-10 h-10 rounded-full object-cover"
              />
              {chatInfo.isOnline && (
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              )}
            </div>
            <div className="ml-3">
              <h2 className="font-semibold text-gray-900">{chatInfo.name}</h2>
              <p className="text-sm text-gray-500">
                {chatInfo.isOnline ? 'Online' : 'Last seen recently'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Phone size={20} className="text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <Video size={20} className="text-gray-600" />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
              <MoreVertical size={20} className="text-gray-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50 chat-scroll">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <div className="text-6xl mb-4">💬</div>
            <p className="text-lg font-medium">Start the conversation</p>
            <p className="text-sm">Send your first message to {chatInfo.name}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => {
              const isOwnMessage = message.senderId === currentUserId
              const senderProfile = getUserProfile(message.senderId)

              return (
                <div
                  key={message._id}
                  className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    isOwnMessage
                      ? 'bg-whatsapp-green text-white'
                      : 'bg-white text-gray-900 border border-gray-200'
                  }`}>
                    {!isOwnMessage && chatInfo.participants.length > 2 && (
                      <p className="text-xs font-medium text-whatsapp-dark mb-1">
                        {senderProfile?.displayName || 'Unknown User'}
                      </p>
                    )}
                    <p className="break-words">{message.content}</p>
                    <div className={`flex items-center justify-end mt-1 space-x-1 text-xs ${
                      isOwnMessage ? 'text-green-100' : 'text-gray-500'
                    }`}>
                      <span>{formatTime(message.timestamp)}</span>
                      {isOwnMessage && (
                        <span className={message.status === 'read' ? 'text-blue-200' : ''}>
                          {getMessageStatus(message.status)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <button
            type="button"
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <Paperclip size={20} className="text-gray-600" />
          </button>
          
          <div className="flex-1 relative">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="w-full px-4 py-2 pr-12 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-whatsapp-green focus:border-transparent"
            />
            <button
              type="button"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <Smile size={18} className="text-gray-600" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!newMessage.trim()}
            className="p-2 bg-whatsapp-green text-white rounded-full hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  )
}

export default ChatWindow
