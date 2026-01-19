import { useStore } from '../store/useStore'
import { SuitsGame } from './SuitsGame'
import { ChatPanel } from './ChatPanel'

export function Dashboard() {
  const { isDialogOpen } = useStore()

  return (
    <div className="flex h-[calc(100vh-72px)]">
      {/* Game View */}
      <div className={`transition-all duration-500 ${isDialogOpen ? 'w-2/3' : 'w-full'}`}>
        <SuitsGame />
      </div>

      {/* Chat Panel (slides in from right) */}
      <div
        className={`transition-all duration-500 overflow-hidden ${
          isDialogOpen ? 'w-1/3 min-w-[400px] opacity-100' : 'w-0 opacity-0'
        }`}
      >
        <div className="h-full border-l border-firm-border">
          <ChatPanel />
        </div>
      </div>
    </div>
  )
}
