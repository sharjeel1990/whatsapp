
import React, { useState } from 'react'
import { X, Search, Users, MessageCircle } from 'lucide-react'

interface UserProfile {
  _id: string
  user_id: string
  displayName: string
  avatar: string
  status: string
  statusMessage: string
  country: string
  isOnline: boolean
}

interface NewChatModalProps {
  isOpen: boolean
  onClose: () => void
  userProfiles: UserProfile[]
  currentUserId: string
  onCreateChat: (participants: string[], chatType: 'private' | 'group', chatName?: string) => void
}

const NewChatModal: React.FC<NewChatModalProps> = ({
  isOpen,
  onClose,
  userProfiles,
  currentUserId,
  onCreateChat
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedUsers, setSelectedUsers] = useState<string[]>([])
  const [chatType, setChatType] = useState<'private' | 'group'>('private')
  const [groupName, setGroupName] = useState('')

  if (!isOpen) return null

  const availableUsers = userProfiles.filter(user => user.user_id !== currentUserId)
  const filteredUsers = availableUsers.filter(user =>
    user.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.country.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleUserSelect = (userId: string) => {
    if (chatType === 'private') {
      setSelectedUsers([userId])
    } else {
      setSelectedUsers(prev =>
        prev.includes(userId)
          ? prev.filter(id => id !== userId)
          : [...prev, userId]
      )
    }
  }

  const handleCreateChat = () => {
    if (selectedUsers.length === 0) return

    const participants = [currentUserId, ...selectedUsers]
    onCreateChat(participants, chatType, chatType === 'group' ? groupName : undefined)
    
    // Reset form
    setSelectedUsers([])
    setGroupName('')
    setSearchTerm('')
    setChatType('private')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-md mx-4 max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-xl font-semibold">New Chat</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Chat Type Selection */}
        <div className="p-4 border-b">
          <div className="flex space-x-4">
            <button
              onClick={() => setChatType('private')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                chatType === 'private'
                  ? 'bg-whatsapp-green text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <MessageCircle size={16} />
              <span>Private Chat</span>
            </button>
            <button
              onClick={() => setChatType('group')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                chatType === 'group'
                  ? 'bg-whatsapp-green text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Users size={16} />
              <span>Group Chat</span>
            </button>
          </div>
        </div>

        {/* Group Name Input */}
        {chatType === 'group' && (
          <div className="p-4 border-b">
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Group name..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
            />
          </div>
        )}

        {/* Search */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search users by name or country..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
            />
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto">
          {filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Users size={48} className="mx-auto mb-4 opacity-50" />
              <p>No users found</p>
            </div>
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user._id}
                onClick={() => handleUserSelect(user.user_id)}
                className={`flex items-center p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                  selectedUsers.includes(user.user_id) ? 'bg-whatsapp-light' : ''
                }`}
              >
                <div className="relative">
                  <img
                    src={user.avatar}
                    alt={user.displayName}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  {user.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                  )}
                </div>

                <div className="ml-3 flex-1">
                  <h3 className="font-medium text-gray-900">{user.displayName}</h3>
                  <p className="text-sm text-gray-600">
                    {user.country} • {user.status}
                  </p>
                  {user.statusMessage && (
                    <p className="text-xs text-gray-500 truncate">{user.statusMessage}</p>
                  )}
                </div>

                {selectedUsers.includes(user.user_id) && (
                  <div className="w-6 h-6 bg-whatsapp-green rounded-full flex items-center justify-center">
                    <span className="text-white text-sm">✓</span>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t">
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-600">
              {selectedUsers.length > 0 && (
                <span>
                  {selectedUsers.length} user{selectedUsers.length > 1 ? 's' : ''} selected
                </span>
              )}
            </div>
            <button
              onClick={handleCreateChat}
              disabled={selectedUsers.length === 0 || (chatType === 'group' && !groupName.trim())}
              className="px-6 py-2 bg-whatsapp-green text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Create Chat
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewChatModal
