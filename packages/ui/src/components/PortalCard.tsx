import { Briefcase, BookOpen, Crown, Shield, PenTool } from 'lucide-react'
import type { Agent } from '../types/agent'
import { useStore } from '../store/useStore'

interface PortalCardProps {
  agent: Agent
  delay?: number
}

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  briefcase: Briefcase,
  book: BookOpen,
  crown: Crown,
  shield: Shield,
  pen: PenTool,
}

const portalColors: Record<string, string> = {
  'harvey-specter': 'portal-harvey',
  'mike-ross': 'portal-mike',
  'donna-paulsen': 'portal-donna',
  'louis-litt': 'portal-louis',
  'rachel-zane': 'portal-rachel',
}

export function PortalCard({ agent, delay = 0 }: PortalCardProps) {
  const { openDialog } = useStore()
  const IconComponent = iconMap[agent.avatar.icon] || Briefcase
  const portalColor = portalColors[agent.id] || 'portal-harvey'

  return (
    <div
      className="flex flex-col items-center gap-4 floating"
      style={{ animationDelay: `${delay}s` }}
    >
      {/* Portal */}
      <div
        className={`portal-card ${portalColor} w-32 h-32 flex items-center justify-center cursor-pointer`}
        onClick={() => openDialog(agent.id)}
      >
        {/* Particles */}
        <div className="portal-particles" />

        {/* Inner content */}
        <div className="portal-inner">
          <IconComponent className="w-12 h-12 text-white drop-shadow-lg" />
        </div>
      </div>

      {/* Agent Info */}
      <div className="text-center">
        <h3 className="text-lg font-bold text-white">{agent.displayName}</h3>
        <p className="text-sm text-firm-accent">{agent.role}</p>

        {/* Status */}
        <div className="flex items-center justify-center gap-1.5 mt-2">
          <div
            className={`w-2 h-2 rounded-full ${
              agent.status === 'available'
                ? 'bg-green-500 animate-pulse'
                : agent.status === 'busy'
                ? 'bg-yellow-500'
                : 'bg-gray-500'
            }`}
          />
          <span className="text-xs text-firm-muted">
            {agent.status === 'available' ? 'מוכן' : agent.status === 'busy' ? 'עסוק' : 'לא זמין'}
          </span>
        </div>
      </div>

      {/* Tagline */}
      <p className="text-xs text-firm-muted text-center max-w-[150px] italic">
        "{agent.persona.taglineHebrew}"
      </p>
    </div>
  )
}
