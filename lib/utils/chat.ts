import { Message, MessageSource } from '@/components/messages/types'
import { ChatData } from '@/lib/services/api/models/booking.models'

// Utility to transform ChatData to Message (shared by chat-panel and msg-chat-tab)
export function transformChatDataToMessage(chatData: ChatData, hostName: string): Message {
  let reactions: Array<{ emoji: string, users: string[], count: number }> = []
  type ReactionMap = Record<string, { emoji: string; reactedAt?: string }>
  if (chatData && (chatData as { reactions?: ReactionMap }).reactions && typeof (chatData as { reactions?: ReactionMap }).reactions === 'object') {
    const rawReactions = (chatData as { reactions?: ReactionMap }).reactions || {}
    const emojiMap: Record<string, string[]> = {}
    Object.entries(rawReactions).forEach(([userId, reactionObj]) => {
      if (reactionObj.emoji) {
        if (!emojiMap[reactionObj.emoji]) emojiMap[reactionObj.emoji] = []
        emojiMap[reactionObj.emoji].push(userId)
      }
    })
    reactions = Object.entries(emojiMap).map(([emoji, users]) => ({ emoji, users, count: users.length }))
  }

  // Map string literal source to MessageSource enum
  const mapSourceToEnum = (source: string | undefined): MessageSource => {
    switch (source) {
      case 'HOST':
        return MessageSource.HOST
      case 'CO_HOST':
        return MessageSource.CO_HOST
      case 'RENTER':
        return MessageSource.RENTER
      default:
        return MessageSource.HOST // Default fallback
    }
  }

  return {
    id: `${chatData.messageId}`,
    // messageId is mapped to id for Message interface compatibility
    source: mapSourceToEnum(chatData.source),
    senderName: hostName,
    text:
      String(chatData.message?.text)?.trim() ||
      (chatData.message?.files ? "" : "Message content unavailable"),
    createdAt: chatData.createdAt || new Date().toISOString(),
    read: true, // TODO: Implement read status logic
    files: chatData.message?.files || [],
    reactions
  }
}
