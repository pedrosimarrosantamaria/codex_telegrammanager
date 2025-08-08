
'use client'

import { useEffect, useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Conversation } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { User, MessageCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ConversationListProps {
  selectedConversationId: string | null
  onSelectConversation: (conversationId: string) => void
  className?: string
}

export function ConversationList({
  selectedConversationId,
  onSelectConversation,
  className
}: ConversationListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchConversations()
    
    // Actualizar conversaciones cada 5 segundos
    const interval = setInterval(fetchConversations, 5000)
    return () => clearInterval(interval)
  }, [])

  const fetchConversations = async () => {
    try {
      const response = await fetch('/api/conversations')
      if (response.ok) {
        const data = await response.json()
        setConversations(data.conversations || [])
      }
    } catch (error) {
      console.error('Error fetching conversations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const getInitials = (firstName: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase()
  }

  const getDisplayName = (user: any) => {
    if (user.username) return `@${user.username}`
    return `${user.firstName || ''} ${user.lastName || ''}`.trim()
  }

  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <div className="text-center space-y-2">
          <MessageCircle className="w-8 h-8 mx-auto text-gray-400 animate-pulse" />
          <p className="text-sm text-gray-500">Cargando conversaciones...</p>
        </div>
      </div>
    )
  }

  if (conversations.length === 0) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <div className="text-center space-y-2">
          <MessageCircle className="w-8 h-8 mx-auto text-gray-400" />
          <p className="text-sm text-gray-500">No hay conversaciones</p>
        </div>
      </div>
    )
  }

  return (
    <ScrollArea className={cn("h-full", className)}>
      <div className="space-y-1 p-2">
        {conversations.map((conversation) => (
          <div
            key={conversation.id}
            onClick={() => onSelectConversation(conversation.id)}
            className={cn(
              "flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-all duration-200 hover:bg-gray-50",
              selectedConversationId === conversation.id 
                ? "bg-blue-50 border-l-4 border-blue-500" 
                : "hover:shadow-sm"
            )}
          >
            <Avatar className="w-12 h-12">
              <AvatarImage 
                src={conversation.telegramUser?.profilePhoto || undefined} 
                alt={getDisplayName(conversation.telegramUser)}
              />
              <AvatarFallback className="bg-blue-100 text-blue-600">
                {conversation.telegramUser ? 
                  getInitials(conversation.telegramUser.firstName, conversation.telegramUser.lastName) :
                  <User className="w-4 h-4" />
                }
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {conversation.telegramUser ? 
                    getDisplayName(conversation.telegramUser) : 
                    'Usuario desconocido'
                  }
                </p>
                {conversation.lastMessageAt && (
                  <span className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(conversation.lastMessageAt), {
                      addSuffix: true,
                      locale: es
                    })}
                  </span>
                )}
              </div>
              
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600 truncate flex-1">
                  {conversation.lastMessageText || 'Sin mensajes'}
                </p>
                {conversation.unreadCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="ml-2 text-xs min-w-[1.5rem] h-5 flex items-center justify-center rounded-full"
                  >
                    {conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}
