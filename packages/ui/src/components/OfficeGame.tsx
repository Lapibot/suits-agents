import { useState, useEffect } from 'react'
import { useStore } from '../store/useStore'
import { MessageSquare } from 'lucide-react'

interface Character {
  id: string
  name: string
  x: number
  y: number
  targetX: number
  targetY: number
  color: string
  desk: { x: number; y: number }
  isMoving: boolean
  direction: 'left' | 'right'
  action: 'sitting' | 'walking' | 'standing'
}

const OFFICE_WIDTH = 800
const OFFICE_HEIGHT = 500

export function OfficeGame() {
  const { agents, openDialog } = useStore()

  const [characters, setCharacters] = useState<Character[]>([
    { id: 'harvey-specter', name: 'Harvey', x: 650, y: 100, targetX: 650, targetY: 100, color: '#1a365d', desk: { x: 650, y: 100 }, isMoving: false, direction: 'left', action: 'sitting' },
    { id: 'mike-ross', name: 'Mike', x: 500, y: 180, targetX: 500, targetY: 180, color: '#2563eb', desk: { x: 500, y: 180 }, isMoving: false, direction: 'left', action: 'sitting' },
    { id: 'donna-paulsen', name: 'Donna', x: 150, y: 120, targetX: 150, targetY: 120, color: '#dc2626', desk: { x: 150, y: 120 }, isMoving: false, direction: 'right', action: 'sitting' },
    { id: 'louis-litt', name: 'Louis', x: 650, y: 280, targetX: 650, targetY: 280, color: '#7c3aed', desk: { x: 650, y: 280 }, isMoving: false, direction: 'left', action: 'sitting' },
    { id: 'rachel-zane', name: 'Rachel', x: 350, y: 350, targetX: 350, targetY: 350, color: '#059669', desk: { x: 350, y: 350 }, isMoving: false, direction: 'right', action: 'sitting' },
  ])

  const [hoveredCharacter, setHoveredCharacter] = useState<string | null>(null)

  // Random movement
  useEffect(() => {
    const interval = setInterval(() => {
      setCharacters(prev => prev.map(char => {
        // 20% chance to move
        if (Math.random() > 0.8 && !char.isMoving) {
          const shouldGoToDesk = Math.random() > 0.5
          const newTarget = shouldGoToDesk
            ? char.desk
            : {
                x: Math.max(50, Math.min(OFFICE_WIDTH - 100, char.desk.x + (Math.random() - 0.5) * 200)),
                y: Math.max(50, Math.min(OFFICE_HEIGHT - 100, char.desk.y + (Math.random() - 0.5) * 150))
              }
          return {
            ...char,
            targetX: newTarget.x,
            targetY: newTarget.y,
            isMoving: true,
            action: 'walking' as const,
            direction: newTarget.x < char.x ? 'left' : 'right'
          }
        }
        return char
      }))
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  // Animation loop
  useEffect(() => {
    const animate = () => {
      setCharacters(prev => prev.map(char => {
        if (!char.isMoving) return char

        const dx = char.targetX - char.x
        const dy = char.targetY - char.y
        const distance = Math.sqrt(dx * dx + dy * dy)

        if (distance < 3) {
          const atDesk = Math.abs(char.x - char.desk.x) < 10 && Math.abs(char.y - char.desk.y) < 10
          return {
            ...char,
            x: char.targetX,
            y: char.targetY,
            isMoving: false,
            action: atDesk ? 'sitting' : 'standing'
          }
        }

        const speed = 2
        return {
          ...char,
          x: char.x + (dx / distance) * speed,
          y: char.y + (dy / distance) * speed,
          direction: dx < 0 ? 'left' : 'right'
        }
      }))
    }

    const frame = requestAnimationFrame(function loop() {
      animate()
      requestAnimationFrame(loop)
    })

    return () => cancelAnimationFrame(frame)
  }, [])

  const handleCharacterClick = (characterId: string) => {
    openDialog(characterId)
  }

  return (
    <div className="relative w-full h-full overflow-hidden" style={{ minHeight: '600px' }}>
      {/* Office Background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, #1a1a2e 0%, #16213e 100%)',
        }}
      >
        {/* Floor */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{
            height: '70%',
            background: `
              linear-gradient(90deg, rgba(50,50,70,0.3) 1px, transparent 1px),
              linear-gradient(rgba(50,50,70,0.3) 1px, transparent 1px),
              linear-gradient(135deg, #2a2a4a 0%, #1a1a3a 100%)
            `,
            backgroundSize: '40px 40px, 40px 40px, 100% 100%',
            transform: 'perspective(500px) rotateX(30deg)',
            transformOrigin: 'bottom',
          }}
        />

        {/* Window with city view */}
        <div
          className="absolute top-8 left-1/2 -translate-x-1/2"
          style={{
            width: '400px',
            height: '150px',
            background: 'linear-gradient(180deg, #0a0a1a 0%, #1a1a3a 50%, #2a2a4a 100%)',
            border: '8px solid #3a3a5a',
            borderRadius: '4px',
            boxShadow: 'inset 0 0 50px rgba(100,150,255,0.1)',
          }}
        >
          {/* City buildings silhouette */}
          <div className="absolute bottom-0 left-0 right-0 h-20 flex items-end justify-center gap-1 px-4">
            {[40, 60, 35, 80, 50, 70, 45, 55, 75, 40, 65].map((h, i) => (
              <div
                key={i}
                style={{
                  width: '20px',
                  height: `${h}px`,
                  background: '#1a1a2a',
                  position: 'relative',
                }}
              >
                {/* Windows */}
                {Array.from({ length: Math.floor(h / 15) }).map((_, j) => (
                  <div
                    key={j}
                    className="absolute"
                    style={{
                      width: '4px',
                      height: '4px',
                      background: Math.random() > 0.5 ? '#ffd700' : '#333',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      top: `${j * 15 + 5}px`,
                    }}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Firm name on wall */}
        <div className="absolute top-4 left-8 text-2xl font-display text-firm-accent/50">
          PEARSON HARDMAN
        </div>
      </div>

      {/* Desks */}
      <Desk x={620} y={80} label="Harvey's Office" />
      <Desk x={470} y={160} label="Mike" />
      <Desk x={120} y={100} label="Donna" />
      <Desk x={620} y={260} label="Louis's Office" />
      <Desk x={320} y={330} label="Rachel" />

      {/* Characters */}
      {characters.map(char => {
        const agent = agents.find(a => a.id === char.id)
        return (
          <Character
            key={char.id}
            character={char}
            isHovered={hoveredCharacter === char.id}
            onHover={() => setHoveredCharacter(char.id)}
            onLeave={() => setHoveredCharacter(null)}
            onClick={() => handleCharacterClick(char.id)}
            status={agent?.status || 'available'}
          />
        )
      })}

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black/50 px-4 py-2 rounded-lg text-sm text-white/70">
        <MessageSquare className="inline w-4 h-4 mr-2" />
        לחץ על דמות כדי לדבר איתה
      </div>

      {/* Connection status */}
      <div className="absolute bottom-4 right-4 bg-black/50 px-4 py-2 rounded-lg text-sm">
        <span className={`inline-block w-2 h-2 rounded-full mr-2 ${useStore.getState().isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-white/70">
          {useStore.getState().isConnected ? 'מחובר לשרת' : 'לא מחובר'}
        </span>
      </div>
    </div>
  )
}

function Desk({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        width: '100px',
        height: '50px',
      }}
    >
      {/* Desk surface */}
      <div
        className="absolute"
        style={{
          width: '100px',
          height: '50px',
          background: 'linear-gradient(135deg, #4a3728 0%, #3a2718 100%)',
          borderRadius: '4px',
          boxShadow: '0 4px 8px rgba(0,0,0,0.5)',
        }}
      />
      {/* Monitor */}
      <div
        className="absolute"
        style={{
          width: '30px',
          height: '25px',
          background: '#1a1a2a',
          border: '2px solid #3a3a4a',
          borderRadius: '2px',
          left: '35px',
          top: '-20px',
        }}
      >
        <div className="w-full h-full bg-gradient-to-b from-blue-900/50 to-blue-950/50" />
      </div>
      {/* Label */}
      <div className="absolute -bottom-5 left-0 right-0 text-center text-xs text-white/40">
        {label}
      </div>
    </div>
  )
}

function Character({
  character,
  isHovered,
  onHover,
  onLeave,
  onClick,
  status,
}: {
  character: Character
  isHovered: boolean
  onHover: () => void
  onLeave: () => void
  onClick: () => void
  status: string
}) {
  const bobOffset = character.action === 'walking' ? Math.sin(Date.now() / 100) * 3 : 0

  return (
    <div
      className="absolute cursor-pointer transition-transform"
      style={{
        left: character.x,
        top: character.y + bobOffset,
        transform: `scale(${isHovered ? 1.1 : 1}) scaleX(${character.direction === 'left' ? -1 : 1})`,
        zIndex: Math.floor(character.y),
      }}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      onClick={onClick}
    >
      {/* Shadow */}
      <div
        className="absolute"
        style={{
          width: '40px',
          height: '10px',
          background: 'rgba(0,0,0,0.3)',
          borderRadius: '50%',
          top: '55px',
          left: '-5px',
          filter: 'blur(3px)',
        }}
      />

      {/* Body */}
      <div
        className="relative"
        style={{
          width: '30px',
          height: '60px',
        }}
      >
        {/* Head */}
        <div
          style={{
            width: '24px',
            height: '24px',
            background: '#ffd5b5',
            borderRadius: '50%',
            position: 'absolute',
            top: 0,
            left: '3px',
            boxShadow: isHovered ? `0 0 20px ${character.color}` : 'none',
          }}
        >
          {/* Eyes */}
          <div className="absolute top-2 left-1.5 w-1.5 h-1.5 bg-gray-800 rounded-full" />
          <div className="absolute top-2 right-1.5 w-1.5 h-1.5 bg-gray-800 rounded-full" />
          {/* Mouth */}
          <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-2 h-0.5 bg-gray-600 rounded" />
        </div>

        {/* Torso (suit) */}
        <div
          style={{
            width: '28px',
            height: '25px',
            background: character.color,
            borderRadius: '4px 4px 0 0',
            position: 'absolute',
            top: '22px',
            left: '1px',
          }}
        >
          {/* Tie */}
          <div
            style={{
              width: '4px',
              height: '15px',
              background: character.id === 'donna-paulsen' ? 'transparent' : '#c9a227',
              position: 'absolute',
              top: '2px',
              left: '50%',
              transform: 'translateX(-50%)',
              borderRadius: '0 0 2px 2px',
            }}
          />
        </div>

        {/* Legs */}
        <div
          style={{
            width: '24px',
            height: '15px',
            background: '#2a2a3a',
            position: 'absolute',
            top: '45px',
            left: '3px',
            borderRadius: '0 0 4px 4px',
          }}
        />
      </div>

      {/* Name tag */}
      {isHovered && (
        <div
          className="absolute -top-8 left-1/2 -translate-x-1/2 px-2 py-1 rounded text-xs font-bold text-white whitespace-nowrap"
          style={{
            background: character.color,
            boxShadow: `0 0 10px ${character.color}`,
            transform: `translateX(-50%) scaleX(${character.direction === 'left' ? -1 : 1})`,
          }}
        >
          {character.name}
          <div className="text-[10px] font-normal opacity-80">לחץ לשיחה</div>
        </div>
      )}

      {/* Status indicator */}
      <div
        className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-black ${
          status === 'available' ? 'bg-green-500' : status === 'busy' ? 'bg-yellow-500' : 'bg-gray-500'
        }`}
      />

      {/* Action indicator */}
      {character.action === 'sitting' && (
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-[10px] text-white/50">
          💻
        </div>
      )}
    </div>
  )
}
