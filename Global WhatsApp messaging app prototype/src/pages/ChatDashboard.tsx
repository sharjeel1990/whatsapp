
import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useMessaging } from '../hooks/useMessaging'
import ChatSidebar from '../components/ChatSidebar'
import ChatWindow from '../components/ChatWindow'
import NewChatModal from '../components/NewChatModal'
import { MessageCircle, Globe } from 'lucide-react'
import toast from 'react-hot-toast'

const ChatDashboard: React.FC = () => {
  const { user, isAuthenticated, signIn } = useAuth()
  const {
    messages,
    chats,
    userProfiles,
    loading,
    fetchChats,
    fetchMessages,
    fetchUserProfiles,
    sendMessage,
    createChat
  } = useMessaging()

  const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
  const [showNewChatModal, setShowNewChatModal] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      fetchChats()
      fetchUserProfiles()
    }
  }, [isAuthenticated, fetchChats, fetchUserProfiles])

  useEffect(() => {
    if (selectedChatId) {
      fetchMessages(selectedChatId)
    }
  }, [selectedChatId, fetchMessages])

  const handleChatSelect = (chatId: string) => {
    setSelectedChatId(chatId)
  }

  const handleSendMessage = async (content: string) => {
    if (!selectedChatId || !user) return

    const selectedChat = chats.find(c => c.chatId === selectedChatId)
    if (!selectedChat) return

    const recipientId = selectedChat.participants.find(p => p !== user.userId) || ''
    
    try {
      await sendMessage(selectedChatId, content, user.userId, recipientId)
    } catch (error) {
      // Error handled by hook
    }
  }

  const handleCreateChat = async (participants: string[], chatType: 'private' | 'group', chatName?: string) => {
    try {
      const newChat = await createChat(participants, chatType, chatName)
      if (newChat) {
        setSelectedChatId(newChat.chatId)
      }
    } catch (error) {
      // Error handled by hook
    }
  }

  const getChatInfo = (chatId: string) => {
    const chat = chats.find(c => c.chatId === chatId)
    if (!chat) return null

    if (chat.chatType === 'group') {
      return {
        name: chat.chatName || 'Group Chat',
        avatar: 'https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg',
        isOnline: false,
        participants: chat.participants
      }
    }

    const otherParticipant = chat.participants.find(p => p !== user?.userId)
    const profile = userProfiles.find(p => p.user_id === otherParticipant)
    
    return {
      name: profile?.displayName || 'Unknown User',
      avatar: profile?.avatar || 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg',
      isOnline: profile?.isOnline || false,
      participants: chat.participants
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="h-screen flex items-center justify-center bg-gradient-to-br from-whatsapp-dark to-whatsapp-green">
        <div className="text-center text-white p-8">
          <div className="mb-8">
            <Globe size={80} className="mx-auto mb-4 opacity-90" />
            <h1 className="text-4xl font-bold mb-2">Global Messenger</h1>
            <p className="text-xl opacity-90">Connect with anyone, anywhere in the world</p>
          </div>
          
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">🌍 Unlimited Global Messaging</h2>
            <div className="space-y-3 text-left">
              <div className="flex items-center">
                <MessageCircle size={20} className="mr-3 text-green-300" />
                <span>Send unlimited messages worldwide</span>
              </div>
              <div className="flex items-center">
                <Globe size={20} className="mr-3 text-blue-300" />
                <span>Connect with users from any country</span>
              </div>
              <div className="flex items-center">
                <span className="mr-3 text-yellow-300">⚡</span>
                <span>Real-time messaging & delivery status</span>
              </div>
              <div className="flex items-center">
                <span className="mr-3 text-purple-300">🔒</span>
                <span>Secure & private conversations</span>
              </div>
            </div>
          </div>

          <button
            onClick={signIn}
            className="bg-white text-whatsapp-dark px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors text-lg"
          >
            Start Messaging Globally 🚀
          </button>
          
          <p className="mt-4 text-sm opacity-75">
            Join millions of users connecting across the globe
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-whatsapp-green mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your global conversations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen flex">
      <ChatSidebar
        chats={chats}
        userProfiles={userProfiles}
        currentUserId={user?.userId || ''}
        selectedChatId={selectedChatId}
        onChatSelect={handleChatSelect}
        onNewChat={() => setShowNewChatModal(true)}
      />

      {selectedChatId ? (
        <ChatWindow
          chatId={selectedChatId}
          messages={messages}
          userProfiles={userProfiles}
          currentUserId={user?.userId || ''}
          onSendMessage={handleSendMessage}
          chatInfo={getChatInfo(selectedChatId)!}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <MessageCircle size={80} className="mx-auto mb-6 text-gray-400" />
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              Welcome to Global Messenger
            </h2>
            <p className="text-gray-500 mb-6">
              Select a chat to start messaging or create a new conversation
            </p>
            <button
              onClick={() => setShowNewChatModal(true)}
              className="bg-whatsapp-green text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors"
            >
              Start New Chat
            </button>
          </div>
        </div>
      )}

      <NewChatModal
        isOpen={showNewChatModal}
        onClose={() => setShowNewChatModal(false)}
        userProfiles={userProfiles}
        currentUserId={user?.userId || ''}
        onCreateChat={handleCreateChat}
      />
    </div>
  )
}

export default ChatDashboard
