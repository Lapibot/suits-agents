import { useState, useRef, useEffect } from 'react'
import {
  X,
  ArrowRight,
  Send,
  Paperclip,
  Briefcase,
  BookOpen,
  Crown,
  Shield,
  PenTool,
  Users,
  Search,
  Loader2,
} from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Agent, Message } from '../types/agent'

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  book: BookOpen,
  crown: Crown,
  shield: Shield,
  pen: PenTool,
}

export function ChatDialog() {
  const {
    agents,
    activeAgentId,
    chatSessions,
    closeDialog,
    sendMessage,
    isLoading,
  } = useStore()

  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const agent = agents.find((a) => a.id === activeAgentId)
  const session = activeAgentId ? chatSessions[activeAgentId] : null

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [session?.messages])

  if (!agent || !session) return null

  const IconComponent = iconMap[agent.avatar.icon] || Briefcase

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      sendMessage(input.trim())
      setInput('')
    }
  }

  const handleQuickAction = (prompt: string) => {
    setInput(prompt + ' ')
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={closeDialog}
      />

      {/* Dialog Panel */}
      <div className="dialog-enter relative mr-auto w-full max-w-2xl h-full bg-firm-panel border-r border-firm-border flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-firm-border">
          <button
            onClick={closeDialog}
            className="flex items-center gap-2 text-firm-muted hover:text-firm-text transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
            <span>חזרה</span>
          </button>

          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: agent.avatar.color }}
            >
              <IconComponent className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <h2 className="font-semibold text-firm-text">{agent.name}</h2>
              <p className="text-xs text-firm-muted">{agent.role}</p>
            </div>
          </div>

          <button
            onClick={closeDialog}
            className="p-2 hover:bg-firm-border rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-firm-muted" />
          </button>
        </div>

        {/* Agent Info Banner */}
        <div className="p-4 bg-firm-darker border-b border-firm-border">
          <div className="flex items-start gap-4">
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: agent.avatar.color }}
            >
              <IconComponent className="w-8 h-8 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-firm-text mb-1">{agent.name}</h3>
              <p className="text-sm text-firm-accent mb-2">{agent.role}</p>
              <p className="text-xs text-firm-muted italic">
                "{agent.persona.taglineHebrew}"
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-3 border-b border-firm-border flex gap-2 overflow-x-auto">
          {agent.quickActions.map((action, idx) => (
            <button
              key={idx}
              onClick={() => handleQuickAction(action.prompt)}
              className="flex items-center gap-2 px-3 py-1.5 bg-firm-darker hover:bg-firm-border border border-firm-border rounded-lg text-sm text-firm-text whitespace-nowrap transition-colors"
            >
              <Search className="w-3 h-3" />
              {action.label}
            </button>
          ))}
          {agent.canDelegateTo.length > 0 && (
            <button className="flex items-center gap-2 px-3 py-1.5 bg-firm-darker hover:bg-firm-border border border-firm-border rounded-lg text-sm text-firm-muted whitespace-nowrap transition-colors">
              <Users className="w-3 h-3" />
              הפנה לצוות
            </button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {session.messages.map((message) => (
            <ChatMessage key={message.id} message={message} agent={agent} />
          ))}
          {isLoading && (
            <div className="flex items-center gap-3 text-firm-muted">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-sm">{agent.displayName} מקליד...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-firm-border">
          <div className="flex items-center gap-3 bg-firm-darker rounded-xl border border-firm-border focus-within:border-firm-accent transition-colors">
            <button
              type="button"
              className="p-3 text-firm-muted hover:text-firm-text transition-colors"
            >
              <Paperclip className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`שלח הודעה ל-${agent.displayName}...`}
              className="flex-1 bg-transparent py-3 text-firm-text placeholder:text-firm-muted focus:outline-none"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-3 text-firm-accent hover:text-firm-gold disabled:text-firm-muted disabled:cursor-not-allowed transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

interface ChatMessageProps {
  message: Message
  agent: Agent
}

function ChatMessage({ message, agent }: ChatMessageProps) {
  const isUser = message.role === 'user'
  const IconComponent = iconMap[agent.avatar.icon] || Briefcase

  return (
    <div className={`message-enter flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          isUser ? 'bg-firm-accent' : ''
        }`}
        style={!isUser ? { backgroundColor: agent.avatar.color } : undefined}
      >
        {isUser ? (
          <span className="text-xs font-bold text-firm-darker">את</span>
        ) : (
          <IconComponent className="w-4 h-4 text-white" />
        )}
      </div>

      {/* Message Bubble */}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-firm-accent text-firm-darker'
            : 'bg-firm-darker border border-firm-border text-firm-text'
        }`}
      >
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        <span
          className={`text-xs mt-2 block ${
            isUser ? 'text-firm-darker/60' : 'text-firm-muted'
          }`}
        >
          {new Date(message.timestamp).toLocaleTimeString('he-IL', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </div>
  )
}
