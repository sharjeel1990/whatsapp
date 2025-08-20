
import React from 'react'
import { formatDistanceToNow } from 'date-fns'
import { MessageCircle, Users, Search, MoreVertical } from 'lucide-react'

interface Chat {
  _id: string
  chatId: string
  participants: string[]
  chatType: string
  chatName: string
  lastMessage: string
  lastMessageTime: string
  isActive: boolean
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

interface ChatSidebarProps {
  chats: Chat[]
  userProfiles: UserProfile[]
  currentUserId: string
  selectedChatId: string | null
  onChatSelect: (chatId: string) => void
  onNewChat: () => void
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({
  chats,
  userProfiles,
  currentUserId,
  selectedChatId,
  onChatSelect,
  onNewChat
}) => {
  const getChatDisplayInfo = (chat: Chat) => {
    if (chat.chatType === 'group') {
      return {
        name: chat.chatName || 'Group Chat',
        avatar: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg',
        isOnline: false
      }
    }

    const otherParticipant = chat.participants.find(p => p !== currentUserId)
    const profile = userProfiles.find(p => p.user_id === otherParticipant)
    
    return {
      name: profile?.displayName || 'Unknown User',
      avatar: profile?.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
      isOnline: profile?.isOnline || false
    }
  }

  const formatTime = (timestamp: string) => {
    try {
      return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
    } catch {
      return 'now'
    }
  }

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-whatsapp-dark text-white">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold">Global Messenger</h1>
          <div className="flex items-center space-x-2">
            <button 
              onClick={onNewChat}
              className="p-2 hover:bg-whatsapp-green rounded-full transition-colors"
              title="New Chat"
            >
              <MessageCircle size={20} />
            </button>
            <button className="p-2 hover:bg-whatsapp-green rounded-full transition-colors">
              <MoreVertical size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="p-3 bg-gray-50">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search chats..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
          />
        </div>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto chat-scroll">
        {chats.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-500">
            <MessageCircle size={48} className="mb-4 opacity-50" />
            <p className="text-lg font-medium">No chats yet</p>
            <p className="text-sm">Start a conversation!</p>
          </div>
        ) : (
          chats.map((chat) => {
            const { name, avatar, isOnline } = getChatDisplayInfo(chat)
            const isSelected = chat.chatId === selectedChatId

            return (
              <div
                key={chat._id}
                onClick={() => onChatSelect(chat.chatId)}
                className={`flex items-center p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                  isSelected ? 'bg-whatsapp-light border-r-4 border-whatsapp-green' : ''
                }`}
              >
                <div className="relative">
                  <img
                    src={avatar}
                    alt={name}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>

                <div className="ml-3 flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium text-gray-900 truncate">
                      {name}
                      {chat.chatType === 'group' && (
                        <Users size={14} className="inline ml-1 text-gray-500" />
                      )}
                    </h3>
                    <span className="text-xs text-gray-500">
                      {chat.lastMessageTime && formatTime(chat.lastMessageTime)}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 truncate">
                    {chat.lastMessage || 'No messages yet'}
                  </p>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      <div className="p-3 bg-gray-50 border-t">
        <div className="text-center text-xs text-gray-500">
          🌍 Connect with anyone, anywhere
        </div>
      </div>
    </div>
  )
}

export default ChatSidebar
