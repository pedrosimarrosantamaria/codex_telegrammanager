
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { TelegramWebhookUpdate, MessageType } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const update: TelegramWebhookUpdate = await request.json()
    
    if (!update.message) {
      return NextResponse.json({ ok: true })
    }

    const message = update.message
    const user = message.from
    const chat = message.chat

    // Crear o actualizar usuario de Telegram
    const telegramUser = await prisma.telegramUser.upsert({
      where: { id: user.id.toString() },
      update: {
        username: user.username || null,
        firstName: user.first_name || '',
        lastName: user.last_name || null,
        languageCode: user.language_code || null,
        updatedAt: new Date()
      },
      create: {
        id: user.id.toString(),
        username: user.username || null,
        firstName: user.first_name || '',
        lastName: user.last_name || null,
        isBot: user.is_bot || false,
        languageCode: user.language_code || null
      }
    })

    // Crear o actualizar conversación
    const conversation = await prisma.conversation.upsert({
      where: { telegramChatId: chat.id.toString() },
      update: {
        lastMessageAt: new Date(message.date * 1000),
        lastMessageText: message.text || getMessagePreview(message),
        unreadCount: { increment: 1 },
        updatedAt: new Date()
      },
      create: {
        telegramUserId: user.id.toString(),
        telegramChatId: chat.id.toString(),
        lastMessageAt: new Date(message.date * 1000),
        lastMessageText: message.text || getMessagePreview(message),
        unreadCount: 1
      }
    })

    // Determinar tipo de mensaje
    let messageType = MessageType.TEXT
    let mediaUrl = null
    let mediaType = null
    let fileName = null

    if (message.photo) {
      messageType = MessageType.PHOTO
      // Obtener la foto de mayor resolución
      const photo = message.photo[message.photo.length - 1]
      mediaUrl = await downloadTelegramFile(photo.file_id)
      mediaType = 'image/jpeg'
    } else if (message.document) {
      messageType = MessageType.DOCUMENT
      mediaUrl = await downloadTelegramFile(message.document.file_id)
      mediaType = message.document.mime_type || 'application/octet-stream'
      fileName = message.document.file_name
    } else if (message.audio) {
      messageType = MessageType.AUDIO
      mediaUrl = await downloadTelegramFile(message.audio.file_id)
      mediaType = message.audio.mime_type || 'audio/mpeg'
    } else if (message.video) {
      messageType = MessageType.VIDEO
      mediaUrl = await downloadTelegramFile(message.video.file_id)
      mediaType = message.video.mime_type || 'video/mp4'
    } else if (message.voice) {
      messageType = MessageType.VOICE
      mediaUrl = await downloadTelegramFile(message.voice.file_id)
      mediaType = message.voice.mime_type || 'audio/ogg'
    } else if (message.sticker) {
      messageType = MessageType.STICKER
      mediaUrl = await downloadTelegramFile(message.sticker.file_id)
      mediaType = 'image/webp'
    } else if (message.location) {
      messageType = MessageType.LOCATION
    } else if (message.contact) {
      messageType = MessageType.CONTACT
    }

    // Crear mensaje
    await prisma.message.create({
      data: {
        telegramMessageId: message.message_id.toString(),
        conversationId: conversation.id,
        telegramUserId: user.id.toString(),
        content: message.text || null,
        messageType,
        mediaUrl,
        mediaType,
        fileName,
        isFromBot: false,
        sentAt: new Date(message.date * 1000)
      }
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

function getMessagePreview(message: any): string {
  if (message.text) return message.text
  if (message.photo) return '📷 Foto'
  if (message.document) return `📄 ${message.document.file_name || 'Documento'}`
  if (message.audio) return '🎵 Audio'
  if (message.video) return '🎥 Video'
  if (message.voice) return '🎤 Nota de voz'
  if (message.sticker) return '😊 Sticker'
  if (message.location) return '📍 Ubicación'
  if (message.contact) return '👤 Contacto'
  return 'Mensaje'
}

async function downloadTelegramFile(fileId: string): Promise<string | null> {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN
    if (!botToken) return null

    // Obtener información del archivo
    const fileResponse = await fetch(
      `https://api.telegram.org/bot${botToken}/getFile?file_id=${fileId}`
    )
    const fileData = await fileResponse.json()
    
    if (!fileData.ok) return null

    // Descargar el archivo
    const fileUrl = `https://api.telegram.org/file/bot${botToken}/${fileData.result.file_path}`
    const downloadResponse = await fetch(fileUrl)
    
    if (!downloadResponse.ok) return null

    // Aquí deberías subir el archivo a tu servicio de almacenamiento
    // Por ahora retornamos la URL de Telegram (temporal)
    return fileUrl
  } catch (error) {
    console.error('Error downloading file:', error)
    return null
  }
}
