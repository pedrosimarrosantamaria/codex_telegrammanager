
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { prisma } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { conversationId, message, mediaUrl, mediaType } = await request.json()

    if (!conversationId || !message) {
      return NextResponse.json(
        { error: 'Conversation ID and message are required' },
        { status: 400 }
      )
    }

    // Obtener la conversación
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: { telegramUser: true }
    })

    if (!conversation) {
      return NextResponse.json(
        { error: 'Conversation not found' },
        { status: 404 }
      )
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN
    if (!botToken) {
      return NextResponse.json(
        { error: 'Bot token not configured' },
        { status: 500 }
      )
    }

    let telegramResponse
    
    if (mediaUrl && mediaType) {
      // Enviar mensaje con media
      const formData = new FormData()
      formData.append('chat_id', conversation.telegramChatId)
      formData.append('caption', message)

      if (mediaType.startsWith('image/')) {
        // Enviar foto
        const response = await fetch(mediaUrl)
        const blob = await response.blob()
        formData.append('photo', blob)
        
        const photoUrl = 'https://i.ytimg.com/vi/UhZtrhV7t3U/maxresdefault.jpg' + botToken + '/sendPhoto'
        telegramResponse = await fetch(photoUrl, {
          method: 'POST',
          body: formData
        })
      } else {
        // Enviar documento
        const response = await fetch(mediaUrl)
        const blob = await response.blob()
        formData.append('document', blob)
        
        const docUrl = 'https://api.telegram.org/bot' + botToken + '/sendDocument'
        telegramResponse = await fetch(docUrl, {
          method: 'POST',
          body: formData
        })
      }
    } else {
      // Enviar mensaje de texto
      const messageUrl = 'https://api.telegram.org/bot' + botToken + '/sendMessage'
      telegramResponse = await fetch(messageUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: conversation.telegramChatId,
          text: message
        })
      })
    }

    const telegramData = await telegramResponse.json()

    if (!telegramData.ok) {
      return NextResponse.json(
        { error: 'Failed to send message to Telegram' },
        { status: 500 }
      )
    }

    // Guardar el mensaje en la base de datos
    const savedMessage = await prisma.message.create({
      data: {
        telegramMessageId: telegramData.result.message_id.toString(),
        conversationId: conversation.id,
        telegramUserId: conversation.telegramUserId,
        content: message,
        messageType: mediaUrl ? (mediaType.startsWith('image/') ? 'PHOTO' : 'DOCUMENT') : 'TEXT',
        mediaUrl: mediaUrl || null,
        mediaType: mediaType || null,
        isFromBot: true,
        sentAt: new Date(telegramData.result.date * 1000)
      },
      include: {
        telegramUser: true
      }
    })

    // Actualizar la conversación
    await prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: new Date(),
        lastMessageText: message,
        updatedAt: new Date()
      }
    })

    return NextResponse.json({
      success: true,
      message: savedMessage
    })
  } catch (error) {
    console.error('Send message error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
