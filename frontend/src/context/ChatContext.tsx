import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Conversation, Message } from '../types'
import * as api from '../api/client'

interface ChatState {
  conversations: Conversation[]
  activeConversationId: string | null
  messages: Message[]
  sending: boolean
  loadingConversations: boolean
  loadingMessages: boolean
  error: string | null
}

interface ChatActions {
  sendMessage: (text: string) => Promise<void>
  selectConversation: (id: string) => Promise<void>
  newConversation: () => void
  deleteConversation: (id: string) => Promise<void>
  loadConversations: () => Promise<void>
  clearError: () => void
}

type ChatContextType = ChatState & ChatActions

const ChatContext = createContext<ChatContextType | null>(null)

export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [sending, setSending] = useState(false)
  const [loadingConversations, setLoadingConversations] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadConversations = useCallback(async () => {
    setLoadingConversations(true)
    try {
      const data = await api.getConversations()
      setConversations(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load conversations')
    } finally {
      setLoadingConversations(false)
    }
  }, [])

  const selectConversation = useCallback(async (id: string) => {
    setActiveConversationId(id)
    setMessages([])
    setLoadingMessages(true)
    try {
      const detail = await api.getConversation(id)
      setMessages(detail.messages)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load messages')
    } finally {
      setLoadingMessages(false)
    }
  }, [])

  const newConversation = useCallback(() => {
    setActiveConversationId(null)
    setMessages([])
    setError(null)
  }, [])

  const sendMessage = useCallback(async (text: string) => {
    setSending(true)
    setError(null)

    // Optimistically add user message
    const tempUserMsg: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, tempUserMsg])

    try {
      const res = await api.sendMessage({
        conversation_id: activeConversationId ?? undefined,
        message: text,
      })

      // If this was a new conversation, set the active ID
      if (!activeConversationId) {
        setActiveConversationId(res.conversation_id)
      }

      // Add assistant message
      const assistantMsg: Message = {
        id: `resp-${Date.now()}`,
        role: 'assistant',
        content: res.response,
        timestamp: res.timestamp,
      }
      setMessages(prev => [...prev, assistantMsg])

      // Refresh conversation list
      await loadConversations()
    } catch (e) {
      const errMsg = e instanceof Error ? e.message : 'Failed to send message'
      setError(errMsg)
      // Add error as assistant message for inline display
      const errorMsg: Message = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: `⚠️ ${errMsg}`,
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setSending(false)
    }
  }, [activeConversationId, loadConversations])

  const deleteConversation = useCallback(async (id: string) => {
    try {
      await api.deleteConversation(id)
      setConversations(prev => prev.filter(c => c.id !== id))
      if (activeConversationId === id) {
        setActiveConversationId(null)
        setMessages([])
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete conversation')
    }
  }, [activeConversationId])

  const clearError = useCallback(() => setError(null), [])

  // Load conversations on mount
  useEffect(() => {
    loadConversations()
  }, [loadConversations])

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversationId,
        messages,
        sending,
        loadingConversations,
        loadingMessages,
        error,
        sendMessage,
        selectConversation,
        newConversation,
        deleteConversation,
        loadConversations,
        clearError,
      }}
    >
      {children}
    </ChatContext.Provider>
  )
}

export function useChat(): ChatContextType {
  const ctx = useContext(ChatContext)
  if (!ctx) throw new Error('useChat must be used within ChatProvider')
  return ctx
}
