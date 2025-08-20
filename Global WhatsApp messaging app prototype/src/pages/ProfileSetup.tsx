
import React, { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useMessaging } from '../hooks/useMessaging'
import { ArrowLeft, Camera, Globe, Phone, MessageCircle } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'

const ProfileSetup: React.FC = () => {
  const { user, isAuthenticated } = useAuth()
  const { userProfiles, fetchUserProfiles, updateUserProfile } = useMessaging()
  const navigate = useNavigate()
  
  const [profile, setProfile] = useState({
    displayName: '',
    avatar: '',
    statusMessage: '',
    phoneNumber: '',
    country: '',
    status: 'online'
  })

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchUserProfiles()
    }
  }, [isAuthenticated, user, fetchUserProfiles])

  useEffect(() => {
    if (user && userProfiles.length > 0) {
      const userProfile = userProfiles.find(p => p.user_id === user.userId)
      if (userProfile) {
        setProfile({
          displayName: userProfile.displayName || '',
          avatar: userProfile.avatar || '',
          statusMessage: userProfile.statusMessage || '',
          phoneNumber: userProfile.phoneNumber || '',
          country: userProfile.country || '',
          status: userProfile.status || 'online'
        })
      }
    }
  }, [user, userProfiles])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!user) return

    try {
      await updateUserProfile(user.userId, {
        ...profile,
        isOnline: true,
        lastSeen: new Date().toISOString()
      })
      
      toast.success('Profile updated successfully!')
      navigate('/')
    } catch (error) {
      // Error handled by hook
    }
  }

  const avatarOptions = [
    'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg',
    'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg',
    'https://images.pexels.com/photos/733872/pexels-photo-733872.jpeg',
    'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg',
    'https://images.pexels.com/photos/1130626/pexels-photo-1130626.jpeg',
    'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg'
  ]

  const countryOptions = [
    'United States', 'China', 'India', 'Germany', 'United Kingdom',
    'France', 'Italy', 'Spain', 'Canada', 'Australia', 'Japan',
    'South Korea', 'Brazil', 'Mexico', 'Russia', 'South Africa'
  ]

  if (!isAuthenticated) {
    navigate('/')
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center mb-8">
          <button
            onClick={() => navigate('/')}
            className="p-2 hover:bg-gray-200 rounded-full transition-colors mr-4"
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Profile Setup</h1>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Avatar Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <Camera size={16} className="inline mr-2" />
                Choose Avatar
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                {avatarOptions.map((avatarUrl, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setProfile(prev => ({ ...prev, avatar: avatarUrl }))}
                    className={`relative w-16 h-16 rounded-full overflow-hidden border-2 transition-colors ${
                      profile.avatar === avatarUrl
                        ? 'border-whatsapp-green'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <img
                      src={avatarUrl}
                      alt={`Avatar ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {profile.avatar === avatarUrl && (
                      <div className="absolute inset-0 bg-whatsapp-green bg-opacity-20 flex items-center justify-center">
                        <span className="text-white text-lg">✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Display Name */}
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-2">
                Display Name
              </label>
              <input
                type="text"
                id="displayName"
                value={profile.displayName}
                onChange={(e) => setProfile(prev => ({ ...prev, displayName: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
                placeholder="Enter your display name"
                required
              />
            </div>

            {/* Status Message */}
            <div>
              <label htmlFor="statusMessage" className="block text-sm font-medium text-gray-700 mb-2">
                <MessageCircle size={16} className="inline mr-2" />
                Status Message
              </label>
              <input
                type="text"
                id="statusMessage"
                value={profile.statusMessage}
                onChange={(e) => setProfile(prev => ({ ...prev, statusMessage: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
                placeholder="What's on your mind?"
                maxLength={200}
              />
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 mb-2">
                <Phone size={16} className="inline mr-2" />
                Phone Number
              </label>
              <input
                type="tel"
                id="phoneNumber"
                value={profile.phoneNumber}
                onChange={(e) => setProfile(prev => ({ ...prev, phoneNumber: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
                placeholder="+1 234 567 8900"
              />
            </div>

            {/* Country */}
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-2">
                <Globe size={16} className="inline mr-2" />
                Country
              </label>
              <select
                id="country"
                value={profile.country}
                onChange={(e) => setProfile(prev => ({ ...prev, country: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
                required
              >
                <option value="">Select your country</option>
                {countryOptions.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            {/* Online Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Online Status
              </label>
              <select
                id="status"
                value={profile.status}
                onChange={(e) => setProfile(prev => ({ ...prev, status: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-whatsapp-green"
              >
                <option value="online">🟢 Online</option>
                <option value="away">🟡 Away</option>
                <option value="busy">🔴 Busy</option>
                <option value="offline">⚫ Offline</option>
              </select>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                className="w-full bg-whatsapp-green text-white py-3 px-4 rounded-lg hover:bg-green-600 transition-colors font-medium"
              >
                Save Profile & Start Messaging
              </button>
            </div>
          </form>
        </div>

        {/* Features Preview */}
        <div className="mt-8 bg-gradient-to-r from-whatsapp-dark to-whatsapp-green rounded-lg p-6 text-white">
          <h3 className="text-xl font-semibold mb-4">🌍 Ready to Connect Globally?</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div className="flex items-center">
              <MessageCircle size={16} className="mr-2 text-green-300" />
              <span>Unlimited messaging worldwide</span>
            </div>
            <div className="flex items-center">
              <Globe size={16} className="mr-2 text-blue-300" />
              <span>Connect with users globally</span>
            </div>
            <div className="flex items-center">
              <span className="mr-2 text-yellow-300">⚡</span>
              <span>Real-time delivery status</span>
            </div>
            <div className="flex items-center">
              <span className="mr-2 text-purple-300">👥</span>
              <span>Group chats & private messages</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileSetup
