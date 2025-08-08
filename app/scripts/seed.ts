
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Crear usuario administrador de prueba
  const hashedPassword = await bcrypt.hash('johndoe123', 12)
  
  const adminUser = await prisma.user.upsert({
    where: { email: 'john@doe.com' },
    update: {},
    create: {
      email: 'john@doe.com',
      password: hashedPassword,
      name: 'John Doe'
    }
  })

  console.log('✅ Admin user created:', adminUser.email)

  // Crear algunos usuarios de Telegram de ejemplo
  const telegramUser1 = await prisma.telegramUser.upsert({
    where: { id: '123456789' },
    update: {},
    create: {
      id: '123456789',
      username: 'example_user',
      firstName: 'María',
      lastName: 'García',
      profilePhoto: null,
      isBot: false,
      languageCode: 'es'
    }
  })

  const telegramUser2 = await prisma.telegramUser.upsert({
    where: { id: '987654321' },
    update: {},
    create: {
      id: '987654321',
      username: 'test_user',
      firstName: 'Carlos',
      lastName: 'López',
      profilePhoto: null,
      isBot: false,
      languageCode: 'es'
    }
  })

  console.log('✅ Telegram users created')

  // Crear conversaciones de ejemplo
  const conversation1 = await prisma.conversation.upsert({
    where: { telegramChatId: '123456789' },
    update: {},
    create: {
      telegramUserId: '123456789',
      telegramChatId: '123456789',
      unreadCount: 2,
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 5), // 5 minutos atrás
      lastMessageText: 'Hola, ¿cómo estás?',
      isActive: true
    }
  })

  const conversation2 = await prisma.conversation.upsert({
    where: { telegramChatId: '987654321' },
    update: {},
    create: {
      telegramUserId: '987654321',
      telegramChatId: '987654321',
      unreadCount: 0,
      lastMessageAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutos atrás
      lastMessageText: 'Perfecto, gracias por la ayuda',
      isActive: true
    }
  })

  console.log('✅ Conversations created')

  // Crear mensajes de ejemplo
  await prisma.message.createMany({
    data: [
      {
        telegramMessageId: '1001',
        conversationId: conversation1.id,
        telegramUserId: '123456789',
        content: 'Hola, tengo una pregunta sobre el servicio',
        messageType: 'TEXT',
        isFromBot: false,
        isRead: true,
        sentAt: new Date(Date.now() - 1000 * 60 * 10) // 10 minutos atrás
      },
      {
        telegramMessageId: '1002',
        conversationId: conversation1.id,
        telegramUserId: '123456789',
        content: 'Te explico mi situación...',
        messageType: 'TEXT',
        isFromBot: false,
        isRead: true,
        sentAt: new Date(Date.now() - 1000 * 60 * 8) // 8 minutos atrás
      },
      {
        telegramMessageId: '1003',
        conversationId: conversation1.id,
        telegramUserId: '123456789',
        content: 'Hola María, claro que te puedo ayudar. ¿En qué puedo asistirte?',
        messageType: 'TEXT',
        isFromBot: true,
        isRead: false,
        sentAt: new Date(Date.now() - 1000 * 60 * 7) // 7 minutos atrás
      },
      {
        telegramMessageId: '1004',
        conversationId: conversation1.id,
        telegramUserId: '123456789',
        content: 'Hola, ¿cómo estás?',
        messageType: 'TEXT',
        isFromBot: false,
        isRead: false,
        sentAt: new Date(Date.now() - 1000 * 60 * 5) // 5 minutos atrás
      },
      {
        telegramMessageId: '2001',
        conversationId: conversation2.id,
        telegramUserId: '987654321',
        content: '¿Podrían ayudarme con este problema?',
        messageType: 'TEXT',
        isFromBot: false,
        isRead: true,
        sentAt: new Date(Date.now() - 1000 * 60 * 35) // 35 minutos atrás
      },
      {
        telegramMessageId: '2002',
        conversationId: conversation2.id,
        telegramUserId: '987654321',
        content: 'Por supuesto Carlos, te ayudo con eso inmediatamente.',
        messageType: 'TEXT',
        isFromBot: true,
        isRead: true,
        sentAt: new Date(Date.now() - 1000 * 60 * 32) // 32 minutos atrás
      },
      {
        telegramMessageId: '2003',
        conversationId: conversation2.id,
        telegramUserId: '987654321',
        content: 'Perfecto, gracias por la ayuda',
        messageType: 'TEXT',
        isFromBot: false,
        isRead: true,
        sentAt: new Date(Date.now() - 1000 * 60 * 30) // 30 minutos atrás
      }
    ]
  })

  console.log('✅ Messages created')

  // Crear configuración del bot
  await prisma.botConfig.upsert({
    where: { key: 'webhook_set' },
    update: { value: 'false' },
    create: {
      key: 'webhook_set',
      value: 'false',
      description: 'Indica si el webhook de Telegram está configurado'
    }
  })

  console.log('✅ Bot configuration created')
  console.log('🎉 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
