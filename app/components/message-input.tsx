
'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send, Paperclip, Image, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface MessageInputProps {
  onSendMessage: (message: string, mediaUrl?: string, mediaType?: string) => void
  className?: string
}

export function MessageInput({ onSendMessage, className }: MessageInputProps) {
  const [message, setMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [attachedFile, setAttachedFile] = useState<{
    url: string
    type: string
    name: string
  } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!message.trim() && !attachedFile) return

    await onSendMessage(
      message.trim(), 
      attachedFile?.url, 
      attachedFile?.type
    )
    
    setMessage('')
    setAttachedFile(null)
  }

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        setAttachedFile({
          url: data.url,
          type: data.type,
          name: data.fileName
        })
      } else {
        console.error('Error uploading file')
      }
    } catch (error) {
      console.error('Error uploading file:', error)
    } finally {
      setIsUploading(false)
    }
  }

  const removeAttachment = () => {
    setAttachedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className={cn("border-t bg-white p-4", className)}>
      {attachedFile && (
        <div className="mb-3 p-3 bg-blue-50 rounded-lg flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
              {attachedFile.type.startsWith('image/') ? (
                <Image className="w-4 h-4 text-blue-600" />
              ) : (
                <Paperclip className="w-4 h-4 text-blue-600" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {attachedFile.name}
              </p>
              <p className="text-xs text-gray-500">
                {attachedFile.type.startsWith('image/') ? 'Imagen' : 'Archivo'}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={removeAttachment}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex items-end space-x-2">
        <div className="flex-1">
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="text-gray-500 hover:text-gray-700"
            >
              <Paperclip className="w-4 h-4" />
            </Button>
            
            <Input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept="image/*,application/pdf,.doc,.docx,.txt"
              className="hidden"
            />
            
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe un mensaje..."
              className="flex-1"
              disabled={isUploading}
            />
          </div>
        </div>

        <Button
          type="submit"
          size="sm"
          disabled={(!message.trim() && !attachedFile) || isUploading}
          className="bg-blue-600 hover:bg-blue-700 text-white"
        >
          {isUploading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </form>
    </div>
  )
}
