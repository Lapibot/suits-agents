import { Settings, BarChart3, Scale, Wifi, WifiOff } from 'lucide-react'
import { useStore } from '../store/useStore'

export function Header() {
  const { isConnected, agents } = useStore()
  const availableAgents = agents.filter(a => a.status === 'available').length

  return (
    <header className="bg-firm-panel border-b border-firm-border px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo & Title */}
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-br from-firm-accent to-firm-gold rounded-lg flex items-center justify-center shadow-gold">
            <Scale className="w-7 h-7 text-firm-darker" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-semibold tracking-wide gold-shimmer">
              PEARSON HARDMAN
            </h1>
            <p className="text-firm-muted text-sm">& Associates</p>
          </div>
        </div>

        {/* Status Bar */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-sm">
            <StatusBadge label="סוכנים זמינים" value={`${availableAgents}/${agents.length}`} />
            <ConnectionBadge isConnected={isConnected} />
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 border-r border-firm-border pr-6">
            <button className="p-2 hover:bg-firm-border rounded-lg transition-colors">
              <BarChart3 className="w-5 h-5 text-firm-muted hover:text-firm-text" />
            </button>
            <button className="p-2 hover:bg-firm-border rounded-lg transition-colors">
              <Settings className="w-5 h-5 text-firm-muted hover:text-firm-text" />
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}

interface StatusBadgeProps {
  label: string
  value: string
  isOnline?: boolean
}

function StatusBadge({ label, value, isOnline }: StatusBadgeProps) {
  return (
    <div className="flex items-center gap-2 bg-firm-darker px-3 py-1.5 rounded-lg border border-firm-border">
      {isOnline && (
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
      )}
      <span className="text-firm-muted">{label}:</span>
      <span className="text-firm-text font-medium">{value}</span>
    </div>
  )
}

function ConnectionBadge({ isConnected }: { isConnected: boolean }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${
      isConnected
        ? 'bg-green-950/30 border-green-800 text-green-400'
        : 'bg-yellow-950/30 border-yellow-800 text-yellow-400'
    }`}>
      {isConnected ? (
        <>
          <Wifi className="w-4 h-4" />
          <span className="text-sm">מחובר</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4" />
          <span className="text-sm">מצב לא מקוון</span>
        </>
      )}
    </div>
  )
}
