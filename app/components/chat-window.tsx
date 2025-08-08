
'use client'

import { useEffect, useState, useRef } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Message, Conversation } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { User, Phone, Video, MoreVertical, ArrowLeft, Image, FileText, Music, Film, Mic, MapPin, UserCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MessageInput } from './message-input'

interface ChatWindowProps {
  conversationId: string | null
  onBack?: () => void
  className?: string
}

export function ChatWindow({ conversationId, onBack, className }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [conversation, setConversation] = useState<Conversation | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (conversationId) {
      fetchMessages()
      
      // Actualizar mensajes cada 3 segundos
      const interval = setInterval(fetchMessages, 3000)
      return () => clearInterval(interval)
    }
  }, [conversationId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchMessages = async () => {
    if (!conversationId) return

    try {
      const response = await fetch(`/api/conversations/${conversationId}/messages`)
      if (response.ok) {
        const data = await response.json()
        setMessages(data.messages || [])
        
        // También obtener información de la conversación si es la primera carga
        if (!conversation) {
          const convResponse = await fetch('/api/conversations')
          if (convResponse.ok) {
            const convData = await convResponse.json()
            const currentConv = convData.conversations?.find((c: Conversation) => c.id === conversationId)
            setConversation(currentConv || null)
          }
        }
      }
    } catch (error) {
      console.error('Error fetching messages:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (message: string, mediaUrl?: string, mediaType?: string) => {
    if (!conversationId) return

    try {
      const response = await fetch('/api/telegram/send-message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          conversationId,
          message,
          mediaUrl,
          mediaType
        })
      })

      if (response.ok) {
        // Actualizar mensajes inmediatamente
        fetchMessages()
      }
    } catch (error) {
      console.error('Error sending message:', error)
    }
  }

  const getInitials = (firstName: string, lastName?: string) => {
    return `${firstName?.[0] || ''}${lastName?.[0] || ''}`.toUpperCase()
  }

  const getDisplayName = (user: any) => {
    if (!user) return 'Usuario desconocido'
    if (user.username) return `@${user.username}`
    return `${user.firstName || ''} ${user.lastName || ''}`.trim()
  }

  const getMessageIcon = (messageType: string) => {
    switch (messageType) {
      case 'PHOTO': return <Image className="w-4 h-4" />
      case 'DOCUMENT': return <FileText className="w-4 h-4" />
      case 'AUDIO': return <Music className="w-4 h-4" />
      case 'VIDEO': return <Film className="w-4 h-4" />
      case 'VOICE': return <Mic className="w-4 h-4" />
      case 'LOCATION': return <MapPin className="w-4 h-4" />
      case 'CONTACT': return <UserCheck className="w-4 h-4" />
      default: return null
    }
  }

  if (!conversationId) {
    return (
      <div className={cn("flex items-center justify-center h-full bg-gray-50", className)}>
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
            <User className="w-8 h-8 text-blue-600" />
          </div>
          <h3 className="text-lg font-medium text-gray-900">Telegram Manager</h3>
          <p className="text-sm text-gray-500 max-w-xs">
            Selecciona una conversación para comenzar a gestionar los mensajes de tu bot
          </p>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className={cn("flex items-center justify-center h-full", className)}>
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-gray-500">Cargando chat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={cn("flex flex-col h-full", className)}>
      {/* Header del chat */}
      <div className="flex items-center justify-between p-4 border-b bg-white">
        <div className="flex items-center space-x-3">
          {onBack && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onBack}
              className="lg:hidden"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
          )}
          
          <Avatar className="w-10 h-10">
            <AvatarImage 
              src={conversation?.telegramUser?.profilePhoto || undefined}
              alt={getDisplayName(conversation?.telegramUser)}
            />
            <AvatarFallback className="bg-blue-100 text-blue-600">
              {conversation?.telegramUser ? 
                getInitials(conversation.telegramUser.firstName, conversation.telegramUser.lastName) :
                <User className="w-4 h-4" />
              }
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1">
            <h3 className="font-medium text-gray-900">
              {conversation?.telegramUser ? 
                getDisplayName(conversation.telegramUser) : 
                'Usuario desconocido'
              }
            </h3>
            <p className="text-sm text-gray-500">
              {conversation?.telegramUser?.username ? 
                `ID: ${conversation.telegramUser.id}` : 
                'Usuario de Telegram'
              }
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm">
            <Phone className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Video className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Mensajes */}
      <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                "flex items-end space-x-2",
                message.isFromBot ? "justify-end" : "justify-start"
              )}
            >
              {!message.isFromBot && (
                <Avatar className="w-8 h-8">
                  <AvatarImage 
                    src={message.telegramUser?.profilePhoto || undefined}
                    alt={getDisplayName(message.telegramUser)}
                  />
                  <AvatarFallback className="bg-gray-100 text-gray-600 text-xs">
                    {message.telegramUser ? 
                      getInitials(message.telegramUser.firstName, message.telegramUser.lastName) :
                      <User className="w-3 h-3" />
                    }
                  </AvatarFallback>
                </Avatar>
              )}
              
              <div
                className={cn(
                  "max-w-xs lg:max-w-md xl:max-w-lg px-4 py-2 rounded-2xl shadow-sm",
                  message.isFromBot
                    ? "bg-blue-600 text-white rounded-br-md"
                    : "bg-white border rounded-bl-md"
                )}
              >
                {message.mediaUrl && (
                  <div className="mb-2">
                    {message.messageType === 'PHOTO' ? (
                      <div className="relative aspect-video bg-gray-100 rounded overflow-hidden">
                        <img
                          src={message.mediaUrl}
                          alt="Imagen enviada"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded border">
                        {getMessageIcon(message.messageType)}
                        <span className="text-sm font-medium">
                          {message.fileName || 'Archivo adjunto'}
                        </span>
                      </div>
                    )}
                  </div>
                )}
                
                {message.content && (
                  <p className="text-sm whitespace-pre-wrap break-words">
                    {message.content}
                  </p>
                )}
                
                <div className={cn(
                  "flex items-center justify-end mt-1 space-x-1",
                  message.isFromBot ? "text-blue-100" : "text-gray-500"
                )}>
                  <span className="text-xs">
                    {formatDistanceToNow(new Date(message.sentAt), {
                      addSuffix: true,
                      locale: es
                    })}
                  </span>
                </div>
              </div>

              {message.isFromBot && (
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-blue-100 text-blue-600 text-xs">
                    BOT
                  </AvatarFallback>
                </Avatar>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input de mensaje */}
      <MessageInput onSendMessage={handleSendMessage} />
    </div>
  )
}
