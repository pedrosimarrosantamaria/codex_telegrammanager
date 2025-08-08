
export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { prisma } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession()
    
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = params
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '50')
    const skip = (page - 1) * limit

    const messages = await prisma.message.findMany({
      where: { conversationId: id },
      include: {
        telegramUser: true
      },
      orderBy: { sentAt: 'desc' },
      skip,
      take: limit
    })

    // Marcar mensajes como leídos
    await prisma.message.updateMany({
      where: {
        conversationId: id,
        isRead: false,
        isFromBot: false
      },
      data: { isRead: true }
    })

    // Resetear contador de no leídos
    await prisma.conversation.update({
      where: { id },
      data: { unreadCount: 0 }
    })

    return NextResponse.json({ 
      messages: messages.reverse() // Revertir para que aparezcan cronológicamente
    })
  } catch (error) {
    console.error('Get messages error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
