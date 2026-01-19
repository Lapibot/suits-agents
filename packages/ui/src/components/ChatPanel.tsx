import { useState, useRef, useEffect } from 'react'
import { X, Send, Loader2 } from 'lucide-react'
import { useStore } from '../store/useStore'
import type { Agent, Message } from '../types/agent'

export function ChatPanel() {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && !isLoading) {
      sendMessage(input.trim())
      setInput('')
    }
  }

  return (
    <div className="h-full flex flex-col bg-firm-panel">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-firm-border">
        <div className="flex items-center gap-3">
          {/* Character avatar */}
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-lg"
            style={{ background: getAgentColor(agent.id) }}
          >
            {agent.displayName[0]}
          </div>
          <div>
            <h2 className="font-bold text-firm-text">{agent.name}</h2>
            <p className="text-xs text-firm-accent">{agent.role}</p>
          </div>
        </div>
        <button
          onClick={closeDialog}
          className="p-2 hover:bg-firm-border rounded-lg transition-colors"
        >
          <X className="w-5 h-5 text-firm-muted" />
        </button>
      </div>

      {/* Character quote */}
      <div className="px-4 py-2 bg-firm-darker border-b border-firm-border">
        <p className="text-sm text-firm-muted italic">"{agent.persona.taglineHebrew}"</p>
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

      {/* Quick Actions */}
      <div className="px-4 py-2 border-t border-firm-border flex gap-2 overflow-x-auto">
        {agent.quickActions.map((action, idx) => (
          <button
            key={idx}
            onClick={() => setInput(action.prompt + ' ')}
            className="px-3 py-1.5 bg-firm-darker hover:bg-firm-border border border-firm-border rounded-lg text-xs text-firm-text whitespace-nowrap transition-colors"
          >
            {action.label}
          </button>
        ))}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-firm-border">
        <div className="flex items-center gap-3 bg-firm-darker rounded-xl border border-firm-border focus-within:border-firm-accent transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`דבר עם ${agent.displayName}...`}
            className="flex-1 bg-transparent py-3 px-4 text-firm-text placeholder:text-firm-muted focus:outline-none"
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
  )
}

function ChatMessage({ message, agent }: { message: Message; agent: Agent }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white text-sm font-bold ${
          isUser ? 'bg-firm-accent' : ''
        }`}
        style={!isUser ? { background: getAgentColor(agent.id) } : undefined}
      >
        {isUser ? 'א' : agent.displayName[0]}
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

function getAgentColor(agentId: string): string {
  const colors: Record<string, string> = {
    'harvey-specter': '#1a365d',
    'mike-ross': '#2563eb',
    'donna-paulsen': '#dc2626',
    'louis-litt': '#7c3aed',
    'rachel-zane': '#059669',
  }
  return colors[agentId] || '#333'
}
