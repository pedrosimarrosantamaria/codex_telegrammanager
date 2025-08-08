
'use client'

import { useState, useEffect } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { ConversationList } from './conversation-list'
import { ChatWindow } from './chat-window'
import { LogOut, MessageCircle, Menu, X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DashboardLayout() {
  const { data: session } = useSession()
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024)
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false)
      }
    }

    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const handleSelectConversation = (conversationId: string) => {
    setSelectedConversationId(conversationId)
    if (isMobile) {
      setIsMobileMenuOpen(false)
    }
  }

  const handleBackToList = () => {
    setSelectedConversationId(null)
    if (isMobile) {
      setIsMobileMenuOpen(true)
    }
  }

  const handleSignOut = () => {
    signOut({ callbackUrl: '/login' })
  }

  // En móvil, mostrar solo la lista o solo el chat
  if (isMobile) {
    if (selectedConversationId && !isMobileMenuOpen) {
      return (
        <div className="h-screen flex flex-col">
          <ChatWindow
            conversationId={selectedConversationId}
            onBack={handleBackToList}
            className="flex-1"
          />
        </div>
      )
    }

    return (
      <div className="h-screen flex flex-col">
        {/* Header móvil */}
        <div className="flex items-center justify-between p-4 border-b bg-white">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <h1 className="text-lg font-semibold text-gray-900">
              Telegram Manager
            </h1>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="text-gray-600"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>

        {/* Lista de conversaciones */}
        <ConversationList
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
          className="flex-1"
        />
      </div>
    )
  }

  // Diseño desktop (tipo WhatsApp Web)
  return (
    <div className="h-screen flex">
      {/* Panel izquierdo - Lista de conversaciones */}
      <div className="w-1/3 min-w-[300px] max-w-[400px] border-r flex flex-col">
        {/* Header del panel izquierdo */}
        <div className="flex items-center justify-between p-4 border-b bg-gray-50">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                Telegram Manager
              </h1>
              <p className="text-xs text-gray-500">
                {session?.user?.email}
              </p>
            </div>
          </div>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            className="text-gray-600 hover:text-gray-800"
          >
            <LogOut className="w-4 h-4" />
          </Button>
        </div>

        {/* Lista de conversaciones */}
        <ConversationList
          selectedConversationId={selectedConversationId}
          onSelectConversation={handleSelectConversation}
          className="flex-1"
        />
      </div>

      {/* Panel derecho - Chat activo */}
      <div className="flex-1">
        <ChatWindow
          conversationId={selectedConversationId}
          className="h-full"
        />
      </div>
    </div>
  )
}
