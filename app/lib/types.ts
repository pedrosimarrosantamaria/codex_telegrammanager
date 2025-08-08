
export interface TelegramUser {
  id: string;
  username?: string;
  firstName: string;
  lastName?: string;
  profilePhoto?: string;
  isBot: boolean;
  languageCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  telegramUserId: string;
  telegramChatId: string;
  unreadCount: number;
  lastMessageAt?: Date;
  lastMessageText?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  telegramUser: TelegramUser;
  messages: Message[];
}

export interface Message {
  id: string;
  telegramMessageId: string;
  conversationId: string;
  telegramUserId: string;
  content?: string;
  messageType: MessageType;
  mediaUrl?: string;
  mediaType?: string;
  fileName?: string;
  isFromBot: boolean;
  isRead: boolean;
  sentAt: Date;
  createdAt: Date;
  conversation: Conversation;
  telegramUser: TelegramUser;
}

export enum MessageType {
  TEXT = 'TEXT',
  PHOTO = 'PHOTO',
  DOCUMENT = 'DOCUMENT',
  AUDIO = 'AUDIO',
  VIDEO = 'VIDEO',
  VOICE = 'VOICE',
  STICKER = 'STICKER',
  LOCATION = 'LOCATION',
  CONTACT = 'CONTACT'
}

export interface TelegramWebhookUpdate {
  update_id: number;
  message?: TelegramMessage;
  edited_message?: TelegramMessage;
}

export interface TelegramMessage {
  message_id: number;
  from: TelegramApiUser;
  chat: TelegramChat;
  date: number;
  text?: string;
  photo?: TelegramPhotoSize[];
  document?: TelegramDocument;
  audio?: TelegramAudio;
  video?: TelegramVideo;
  voice?: TelegramVoice;
  sticker?: TelegramSticker;
  location?: TelegramLocation;
  contact?: TelegramContact;
}

export interface TelegramApiUser {
  id: number;
  is_bot: boolean;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

export interface TelegramChat {
  id: number;
  type: string;
  username?: string;
  first_name?: string;
  last_name?: string;
}

export interface TelegramPhotoSize {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  file_size?: number;
}

export interface TelegramDocument {
  file_id: string;
  file_unique_id: string;
  file_name?: string;
  mime_type?: string;
  file_size?: number;
}

export interface TelegramAudio {
  file_id: string;
  file_unique_id: string;
  duration: number;
  performer?: string;
  title?: string;
  mime_type?: string;
  file_size?: number;
}

export interface TelegramVideo {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  duration: number;
  mime_type?: string;
  file_size?: number;
}

export interface TelegramVoice {
  file_id: string;
  file_unique_id: string;
  duration: number;
  mime_type?: string;
  file_size?: number;
}

export interface TelegramSticker {
  file_id: string;
  file_unique_id: string;
  width: number;
  height: number;
  is_animated: boolean;
  is_video: boolean;
}

export interface TelegramLocation {
  longitude: number;
  latitude: number;
}

export interface TelegramContact {
  phone_number: string;
  first_name: string;
  last_name?: string;
  user_id?: number;
}

export interface BotConfig {
  id: string;
  key: string;
  value: string;
  description?: string;
  updatedAt: Date;
}

export interface ChatState {
  selectedConversationId: string | null;
  conversations: Conversation[];
  messages: { [conversationId: string]: Message[] };
  isLoading: boolean;
  error: string | null;
}
