import { MessageSquare, Briefcase, BookOpen, Crown, Shield, PenTool } from 'lucide-react'
import type { Agent } from '../types/agent'
import { useStore } from '../store/useStore'

interface AgentCardProps {
  agent: Agent
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  book: BookOpen,
  crown: Crown,
  shield: Shield,
  pen: PenTool,
}

export function AgentCard({ agent }: AgentCardProps) {
  const { openDialog } = useStore()
  const IconComponent = iconMap[agent.avatar.icon] || Briefcase

  return (
    <div
      className="agent-card bg-firm-panel border border-firm-border rounded-xl p-6 cursor-pointer group"
      onClick={() => openDialog(agent.id)}
    >
      {/* Status Indicator */}
      <div className="flex justify-end mb-4">
        <div className="flex items-center gap-1.5">
          <div
            className={`w-2 h-2 rounded-full ${
              agent.status === 'available'
                ? 'bg-green-500'
                : agent.status === 'busy'
                ? 'bg-yellow-500'
                : 'bg-gray-500'
            }`}
          />
          <span className="text-xs text-firm-muted">
            {agent.status === 'available' ? 'זמין' : agent.status === 'busy' ? 'עסוק' : 'לא זמין'}
          </span>
        </div>
      </div>

      {/* Avatar */}
      <div className="flex justify-center mb-4">
        <div
          className="w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
          style={{ backgroundColor: agent.avatar.color }}
        >
          <IconComponent className="w-10 h-10 text-white" />
        </div>
      </div>

      {/* Name & Role */}
      <div className="text-center mb-4">
        <h3 className="text-lg font-semibold text-firm-text mb-1">{agent.displayName}</h3>
        <p className="text-sm text-firm-accent">{agent.role}</p>
      </div>

      {/* Tagline */}
      <p className="text-xs text-firm-muted text-center mb-6 min-h-[32px] italic">
        "{agent.persona.taglineHebrew}"
      </p>

      {/* Chat Button */}
      <button
        className="w-full flex items-center justify-center gap-2 bg-firm-darker hover:bg-firm-border text-firm-text py-2.5 px-4 rounded-lg transition-colors border border-firm-border group-hover:border-firm-accent"
        onClick={(e) => {
          e.stopPropagation()
          openDialog(agent.id)
        }}
      >
        <MessageSquare className="w-4 h-4" />
        <span className="text-sm">התחל שיחה</span>
      </button>

      {/* Quick Actions Preview */}
      <div className="mt-4 flex flex-wrap gap-1 justify-center">
        {agent.quickActions.slice(0, 2).map((action, idx) => (
          <span
            key={idx}
            className="text-xs bg-firm-darker text-firm-muted px-2 py-1 rounded"
          >
            {action.label}
          </span>
        ))}
      </div>
    </div>
  )
}
