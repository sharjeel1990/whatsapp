
import { useState, useCallback } from 'react'
import { lumi } from '../lib/lumi'
import toast from 'react-hot-toast'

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
  phoneNumber: string
  country: string
  isOnline: boolean
}

export const useMessaging = () => {
  const [messages, setMessages] = useState<Message[]>([])
  const [chats, setChats] = useState<Chat[]>([])
  const [userProfiles, setUserProfiles] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(false)

  const fetchChats = useCallback(async () => {
    setLoading(true)
    try {
      const { list } = await lumi.entities.chats.list()
      setChats(list || [])
    } catch (error) {
      console.error('Failed to fetch chats:', error)
      toast.error('Failed to load chats')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchMessages = useCallback(async (chatId: string) => {
    try {
      const { list } = await lumi.entities.messages.list()
      const chatMessages = list?.filter(msg => msg.chatId === chatId) || []
      setMessages(chatMessages)
      return chatMessages
    } catch (error) {
      console.error('Failed to fetch messages:', error)
      toast.error('Failed to load messages')
      return []
    }
  }, [])

  const fetchUserProfiles = useCallback(async () => {
    try {
      const { list } = await lumi.entities.user_profiles.list()
      setUserProfiles(list || [])
      return list || []
    } catch (error) {
      console.error('Failed to fetch user profiles:', error)
      return []
    }
  }, [])

  const sendMessage = async (chatId: string, content: string, senderId: string, recipientId: string) => {
    try {
      const messageId = `msg_${Date.now()}`
      const timestamp = new Date().toISOString()

      const newMessage = {
        messageId,
        senderId,
        recipientId,
        chatId,
        content,
        messageType: 'text',
        timestamp,
        status: 'sent',
        isGroupMessage: false,
        creator: senderId,
        createdAt: timestamp,
        updatedAt: timestamp
      }

      await lumi.entities.messages.create(newMessage)
      
      // Update chat with last message
      const chat = chats.find(c => c.chatId === chatId)
      if (chat) {
        await lumi.entities.chats.update(chat._id, {
          lastMessage: content,
          lastMessageTime: timestamp,
          updatedAt: timestamp
        })
      }

      // Refresh messages
      await fetchMessages(chatId)
      await fetchChats()
      
      toast.success('Message sent!')
      return newMessage
    } catch (error) {
      console.error('Failed to send message:', error)
      toast.error('Failed to send message')
      throw error
    }
  }

  const createChat = async (participants: string[], chatType: 'private' | 'group', chatName?: string) => {
    try {
      const chatId = `chat_${Date.now()}`
      const timestamp = new Date().toISOString()

      const newChat = {
        chatId,
        participants,
        chatType,
        chatName: chatName || '',
        lastMessage: '',
        lastMessageTime: timestamp,
        isActive: true,
        creator: participants[0],
        createdAt: timestamp,
        updatedAt: timestamp
      }

      await lumi.entities.chats.create(newChat)
      await fetchChats()
      
      toast.success('Chat created!')
      return newChat
    } catch (error) {
      console.error('Failed to create chat:', error)
      toast.error('Failed to create chat')
      throw error
    }
  }

  const updateUserProfile = async (userId: string, updates: Partial<UserProfile>) => {
    try {
      const profile = userProfiles.find(p => p.user_id === userId)
      if (profile) {
        await lumi.entities.user_profiles.update(profile._id, {
          ...updates,
          updatedAt: new Date().toISOString()
        })
        await fetchUserProfiles()
        toast.success('Profile updated!')
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
      toast.error('Failed to update profile')
    }
  }

  return {
    messages,
    chats,
    userProfiles,
    loading,
    fetchChats,
    fetchMessages,
    fetchUserProfiles,
    sendMessage,
    createChat,
    updateUserProfile
  }
}
