import { useState, useEffect, useCallback, useRef } from 'react'
import { useStore } from '../store/useStore'
import { Send, X, Loader2, ChevronDown, ChevronUp, Search, Brain, Sparkles, Lock, Check, ArrowRight } from 'lucide-react'

// File Cabinets - represent folders on computer
const FILE_CABINETS = [
  { id: 'projects', name: 'Projects', path: '~/Projects', x: 42, y: 32, color: '#3b82f6' },
  { id: 'documents', name: 'Documents', path: '~/Documents', x: 52, y: 32, color: '#10b981' },
  { id: 'clients', name: 'Clients', path: '~/Clients', x: 47, y: 38, color: '#f59e0b' },
]

// Delegation flow configuration
interface DelegationFlow {
  isActive: boolean
  fromAgent: string
  toAgent: string
  task: string
  phase: 'thinking' | 'delegating' | 'working' | 'done'
  thinkingText: string
}

// Permission request
interface PermissionRequest {
  isActive: boolean
  characterId: string
  characterName: string
  cabinetId: string
  cabinetName: string
  cabinetPath: string
}

// Demo mode configuration
const DEMO_TRIGGER = 'תיקון 13'
const DEMO_THINKING = `המשתמש מבקש ממני לחקור את תיקון 13 לחוק הגנת הפרטיות בישראל. זהו נושא משפטי ישראלי עדכני שדורש חיפוש באינטרנט כדי לקבל מידע מדויק ועדכני.

אתחיל בחיפוש באינטרנט על הנושא.`

const DEMO_SEARCH_QUERY = 'תיקון 13 הגנת פרטיות עיצומים כספיים סכומים קנסות'

const DEMO_RESPONSE = `קיבלתי תמונה מקיפה. הנה סיכום ממוקד:

## תיקון 13 לחוק הגנת הפרטיות – מה שצריך לדעת

### הרקע
ביום 05.08.2024 אושרה במליאת הכנסת הצעת חוק הגנת הפרטיות (תיקון מס' 13), התשפ"ד-2024. התיקון נכנס לתוקף ב-14 באוגוסט 2025 – זו הרפורמה המשמעותית ביותר בדיני הפרטיות בישראל מאז חקיקת החוק ב-1981.

### השינויים המרכזיים

**1. הגדרות חדשות**
התיקון הרחיב את הגדרת "מידע אישי" לכלול כל נתון הנוגע לאדם מזוהה או הניתן לזיהוי. בנוסף נוספה קטגוריה חדשה – "מידע בעל רגישות מיוחדת".

**2. חובת מינוי ממונה הגנת פרטיות (DPO)**
לראשונה, נקבעה בחקיקה החובה למנות ממונה על הגנת הפרטיות בגופים ציבוריים ובכל ארגון שעיסוקו העיקרי כולל עיבוד מידע אישי רגיש בהיקף ניכר.

**3. סמכויות אכיפה משמעותיות**
הרשות להגנת הפרטיות קיבלה "שיניים":
• עיצומים עד **5% ממחזור העסקאות השנתי**
• סמכות לחקירה פלילית
• סמכות להורות על הפסקת עיבוד ומחיקת מידע

**4. פיצויים ללא הוכחת נזק**
בתי המשפט יכולים לפסוק פיצוי של עד **15,000 ₪** ללא הוכחת נזק.

**5. הארכת תקופת ההתיישנות**
מ-2 שנים ל-**7 שנים**.

### הרלוונטיות לקהילה שלנו
• **ייעוץ ללקוחות** – כל עסק שמעבד מידע אישי צריך להיערך
• **משרדי עו"ד עצמם** – עשויים להידרש למנות ממונה
• **הזדמנות עסקית** – תפקיד DPO במיקור חוץ

רוצה שאעמיק בהיבט מסוים?`

interface DemoState {
  isActive: boolean
  phase: 'thinking' | 'searching' | 'synthesizing' | 'done'
  thinkingExpanded: boolean
  searchResults: number
  typedResponse: string
}

// Simple one-line status updates for demo
const DEMO_NOTIFICATIONS = [
  { text: 'מחפש...', delay: 500 },
  { text: 'נמצאו 10 תוצאות', delay: 4000 },
  { text: 'מסנתז תשובה...', delay: 5500 },
  { text: '✓ הושלם', delay: 10000 },
]

// Character definitions with Minecraft-style colors
const CHARACTERS_CONFIG = [
  {
    id: 'harvey-specter',
    name: 'Harvey',
    title: 'Senior Partner',
    skinColor: '#f5d0b0',
    hairColor: '#4a3728',
    suitColor: '#1e3a5f',
    tieColor: '#c9a227',
    eyeColor: '#4a90d9',
    homePosition: { x: 85, y: 18 },
  },
  {
    id: 'mike-ross',
    name: 'Mike',
    title: 'Associate',
    skinColor: '#f5d0b0',
    hairColor: '#d4a574',
    suitColor: '#2563eb',
    tieColor: '#1e40af',
    eyeColor: '#60a5fa',
    homePosition: { x: 55, y: 55 },
  },
  {
    id: 'donna-paulsen',
    name: 'Donna',
    title: 'Executive Assistant',
    skinColor: '#f5d0b0',
    hairColor: '#c45a3b',
    suitColor: '#7c2d12',
    tieColor: 'none',
    eyeColor: '#22c55e',
    homePosition: { x: 72, y: 28 },
  },
  {
    id: 'louis-litt',
    name: 'Louis',
    title: 'Senior Partner',
    skinColor: '#f5d0b0',
    hairColor: '#5c4033',
    suitColor: '#581c87',
    tieColor: '#7c3aed',
    eyeColor: '#a855f7',
    homePosition: { x: 85, y: 68 },
  },
  {
    id: 'rachel-zane',
    name: 'Rachel',
    title: 'Paralegal',
    skinColor: '#8b6914',
    hairColor: '#2d1810',
    suitColor: '#374151',
    tieColor: 'none',
    eyeColor: '#22c55e',
    homePosition: { x: 20, y: 75 },
  },
]

interface GameCharacter {
  id: string
  name: string
  title: string
  skinColor: string
  hairColor: string
  suitColor: string
  tieColor: string
  eyeColor: string
  position: { x: number; y: number }
  homePosition: { x: number; y: number }
  targetPosition: { x: number; y: number } | null
  status: 'idle' | 'working' | 'walking' | 'talking'
  talkingTo: string | null
}

export function SuitsGame() {
  const { sendMessage, chatSessions, isLoading, isConnected, openDialog, closeDialog, activeAgentId } = useStore()
  const [characters, setCharacters] = useState<GameCharacter[]>(
    CHARACTERS_CONFIG.map(c => ({
      ...c,
      position: { ...c.homePosition },
      targetPosition: null,
      status: 'working' as const,
      talkingTo: null,
    }))
  )
  const [selectedChar, setSelectedChar] = useState<string | null>(null)
  const [chatInput, setChatInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  // Demo mode state
  const [demoState, setDemoState] = useState<DemoState>({
    isActive: false,
    phase: 'thinking',
    thinkingExpanded: true,
    searchResults: 0,
    typedResponse: '',
  })
  const [notifications, setNotifications] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Permission request state
  const [permissionRequest, setPermissionRequest] = useState<PermissionRequest>({
    isActive: false,
    characterId: '',
    characterName: '',
    cabinetId: '',
    cabinetName: '',
    cabinetPath: '',
  })

  // Delegation flow state
  const [delegationFlow, setDelegationFlow] = useState<DelegationFlow>({
    isActive: false,
    fromAgent: '',
    toAgent: '',
    task: '',
    phase: 'thinking',
    thinkingText: '',
  })

  // Side panel mode (for watching full flow)
  const [sidePanelMode, setSidePanelMode] = useState(false)
  const [, setActiveFlowAgent] = useState<string | null>(null)

  // Animation loop for walking
  useEffect(() => {
    const interval = setInterval(() => {
      setCharacters(prev => prev.map(char => {
        if (!char.targetPosition) return char

        const dx = char.targetPosition.x - char.position.x
        const dy = char.targetPosition.y - char.position.y
        const distance = Math.sqrt(dx * dx + dy * dy)

        if (distance < 1) {
          return {
            ...char,
            position: char.targetPosition,
            targetPosition: null,
            status: char.talkingTo ? 'talking' : 'working',
          }
        }

        const speed = 1.5  // Faster walking
        return {
          ...char,
          position: {
            x: char.position.x + (dx / distance) * speed,
            y: char.position.y + (dy / distance) * speed,
          },
        }
      }))
    }, 50)

    return () => clearInterval(interval)
  }, [])

  // Random idle movements - HYPERACTIVE mode!
  useEffect(() => {
    const interval = setInterval(() => {
      setCharacters(prev => prev.map(char => {
        if (char.status === 'talking' || char.id === selectedChar) return char

        // 60% chance to move - very fidgety!
        if (Math.random() > 0.4) {
          const offset = {
            x: (Math.random() - 0.5) * 15,  // Larger movements
            y: (Math.random() - 0.5) * 10,
          }
          return {
            ...char,
            targetPosition: {
              x: Math.max(5, Math.min(95, char.homePosition.x + offset.x)),
              y: Math.max(10, Math.min(90, char.homePosition.y + offset.y)),
            },
            status: 'walking' as const,
          }
        }
        return char
      }))
    }, 800)  // Much faster - every 800ms

    return () => clearInterval(interval)
  }, [selectedChar])

  // Focus input when character selected
  useEffect(() => {
    if (selectedChar && inputRef.current) {
      inputRef.current.focus()
    }
  }, [selectedChar])

  // Keyboard shortcuts for permission request
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!permissionRequest.isActive) return

      if (e.key === '1') {
        setPermissionRequest(prev => ({ ...prev, isActive: false }))
        setNotifications([`✓ גישה אושרה`])
      } else if (e.key === '2') {
        setPermissionRequest(prev => ({ ...prev, isActive: false }))
        setNotifications([`✓ גישה אושרה תמיד`])
      } else if (e.key === '3') {
        setPermissionRequest(prev => ({ ...prev, isActive: false }))
        setNotifications([`✗ גישה נדחתה`])
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [permissionRequest.isActive])

  // Check if character is near a file cabinet
  useEffect(() => {
    if (permissionRequest.isActive) return // Don't trigger while one is active

    characters.forEach(char => {
      if (char.status !== 'walking') return

      FILE_CABINETS.forEach(cabinet => {
        const distance = Math.sqrt(
          Math.pow(char.position.x - cabinet.x, 2) +
          Math.pow(char.position.y - cabinet.y, 2)
        )

        if (distance < 8) {
          setPermissionRequest({
            isActive: true,
            characterId: char.id,
            characterName: char.name,
            cabinetId: cabinet.id,
            cabinetName: cabinet.name,
            cabinetPath: cabinet.path,
          })
        }
      })
    })
  }, [characters, permissionRequest.isActive])

  const handleCharClick = useCallback((charId: string) => {
    if (selectedChar === charId) {
      setSelectedChar(null)
      closeDialog()
      // Return character to home position
      setCharacters(prev => prev.map(char =>
        char.id === charId
          ? { ...char, targetPosition: { ...char.homePosition }, status: 'walking' as const, talkingTo: null }
          : char
      ))
    } else {
      setSelectedChar(charId)
      setChatInput('')
      // Open dialog in store to connect to server and set activeAgentId
      openDialog(charId)
      // Move character to front (closer to viewer) - bottom center area
      setCharacters(prev => prev.map(char =>
        char.id === charId
          ? { ...char, targetPosition: { x: 25, y: 85 }, status: 'walking' as const }
          : char
      ))
    }
  }, [selectedChar, openDialog, closeDialog])

  const moveCharacterTo = useCallback((charId: string, targetId: string) => {
    setCharacters(prev => {
      const targetChar = prev.find(c => c.id === targetId)
      if (!targetChar) return prev

      return prev.map(char => {
        if (char.id === charId) {
          return {
            ...char,
            targetPosition: {
              x: targetChar.position.x - 5,
              y: targetChar.position.y,
            },
            status: 'walking' as const,
            talkingTo: targetId,
          }
        }
        return char
      })
    })
  }, [])

  // Start delegation flow (Harvey thinks → sends to Mike)
  const startDelegationFlow = useCallback((fromAgentId: string, task: string) => {
    const fromAgent = CHARACTERS_CONFIG.find(c => c.id === fromAgentId)
    if (!fromAgent) return

    // Harvey always delegates research to Mike
    const toAgentId = 'mike-ross'

    setDelegationFlow({
      isActive: true,
      fromAgent: fromAgentId,
      toAgent: toAgentId,
      task,
      phase: 'thinking',
      thinkingText: `אני צריך לחקור את הנושא הזה... ${fromAgent.name === 'Harvey' ? 'זה עבודה למייק.' : 'בוא נראה...'}`,
    })

    // Enable side panel mode
    setSidePanelMode(true)
    setActiveFlowAgent(fromAgentId)
    setSelectedChar(null)

    // Simple one-line notifications (replace, don't stack)
    setNotifications([`${fromAgent.name} חושב...`])

    // Phase: Delegating after 2 seconds
    setTimeout(() => {
      setDelegationFlow(prev => ({
        ...prev,
        phase: 'delegating',
        thinkingText: `מייק, אני צריך שתחקור "${task}". תעשה את זה מהר.`,
      }))
      setNotifications([`${fromAgent.name} → Mike`])
      moveCharacterTo(fromAgentId, toAgentId)
    }, 2000)

    // Phase: Mike working after 4 seconds
    setTimeout(() => {
      setDelegationFlow(prev => ({ ...prev, phase: 'working' }))
      setActiveFlowAgent(toAgentId)
      setNotifications([`Mike חוקר...`])
      setCharacters(prev => prev.map(c =>
        c.id === toAgentId ? { ...c, status: 'talking' as const } : c
      ))

      // Add message to Mike's session as if user sent it
      const { addMessage, chatSessions } = useStore.getState()

      // Create Mike's session if doesn't exist
      if (!chatSessions[toAgentId]) {
        const mikeAgent = CHARACTERS_CONFIG.find(c => c.id === toAgentId)
        addMessage(toAgentId, 'agent', mikeAgent?.title ? `אני ${mikeAgent.name}. ${mikeAgent.title}. איך אוכל לעזור?` : 'שלום!')
      }

      // Add the delegated task as a message from Harvey
      addMessage(toAgentId, 'user', `[מ-${fromAgent.name}] ${task}`)
    }, 4000)

    // Phase: Done after 8 seconds
    setTimeout(() => {
      setDelegationFlow(prev => ({ ...prev, phase: 'done' }))
      setNotifications([`✓ הושלם`])

      // Add Mike's response
      const { addMessage } = useStore.getState()
      addMessage(toAgentId, 'agent', `סיימתי לחקור את הנושא. מצאתי כמה נקודות מעניינות:\n\n• נקודה ראשונה - מידע רלוונטי\n• נקודה שנייה - תובנות חשובות\n• נקודה שלישית - המלצות לפעולה\n\nרוצה שאעמיק באחד הנושאים?`)
    }, 8000)

    // Clear after 12 seconds
    setTimeout(() => {
      setNotifications([])
    }, 12000)
  }, [moveCharacterTo])

  // Start demo mode animation
  const startDemoMode = useCallback(() => {
    setDemoState({
      isActive: true,
      phase: 'thinking',
      thinkingExpanded: true,
      searchResults: 0,
      typedResponse: '',
    })

    // Simple single-line notifications (replace, don't stack)
    DEMO_NOTIFICATIONS.forEach(({ text, delay }) => {
      setTimeout(() => {
        setNotifications([text])
      }, delay)
    })

    // Phase transitions
    setTimeout(() => {
      setDemoState(prev => ({ ...prev, thinkingExpanded: false }))
    }, 2000)

    setTimeout(() => {
      setDemoState(prev => ({ ...prev, phase: 'searching' }))
    }, 2500)

    setTimeout(() => {
      setDemoState(prev => ({ ...prev, searchResults: 10 }))
    }, 4000)

    setTimeout(() => {
      setDemoState(prev => ({ ...prev, phase: 'synthesizing' }))
    }, 5500)

    // Start typing effect
    setTimeout(() => {
      setDemoState(prev => ({ ...prev, phase: 'done' }))
      let charIndex = 0
      const typeInterval = setInterval(() => {
        if (charIndex < DEMO_RESPONSE.length) {
          setDemoState(prev => ({
            ...prev,
            typedResponse: DEMO_RESPONSE.slice(0, charIndex + 10),
          }))
          charIndex += 10
        } else {
          clearInterval(typeInterval)
          setDemoState(prev => ({ ...prev, typedResponse: DEMO_RESPONSE }))
        }
      }, 20)
    }, 7000)

    // Clear notifications after done
    setTimeout(() => {
      setNotifications([])
    }, 12000)
  }, [])

  const handleSendMessage = useCallback(() => {
    if (!chatInput.trim() || !selectedChar) return

    const message = chatInput.trim()
    setChatInput('')

    // Add user message to session for display
    const { addMessage } = useStore.getState()
    addMessage(selectedChar, 'user', message)

    // Check for demo trigger (תיקון 13)
    if (message.includes(DEMO_TRIGGER)) {
      startDemoMode()
      return
    }

    // Check for research/delegation keywords - triggers delegation flow
    const researchKeywords = ['חקור', 'מחקר', 'research', 'בדוק', 'תבדוק', 'תחקור']
    const isResearchTask = researchKeywords.some(kw => message.includes(kw))

    if (isResearchTask && selectedChar !== 'mike-ross') {
      // Start delegation flow - the agent thinks and sends to Mike
      startDelegationFlow(selectedChar, message)
      return
    }

    // Check if message mentions another character
    const mentionedChar = CHARACTERS_CONFIG.find(c =>
      message.toLowerCase().includes(c.name.toLowerCase())
    )

    if (mentionedChar && mentionedChar.id !== selectedChar) {
      // Move character to the mentioned one
      moveCharacterTo(selectedChar, mentionedChar.id)
    }

    // Log for debugging
    console.log(`[SuitsGame] Sending message to ${selectedChar}: ${message}`)
    console.log(`[SuitsGame] activeAgentId: ${activeAgentId}, isConnected: ${isConnected}`)

    // Send message to Claude
    sendMessage(message)
  }, [chatInput, selectedChar, sendMessage, moveCharacterTo, activeAgentId, isConnected, startDemoMode, startDelegationFlow])

  const selectedCharData = characters.find(c => c.id === selectedChar)
  const session = selectedChar ? chatSessions[selectedChar] : null

  return (
    <div className="relative w-full h-full overflow-hidden select-none" style={{ background: '#1a1a2e' }}>
      {/* Office SVG Background */}
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="floor" width="5" height="5" patternUnits="userSpaceOnUse">
            <rect width="5" height="5" fill="#3d4f5f"/>
            <rect width="2.4" height="2.4" fill="#4a5f6f"/>
            <rect x="2.5" y="2.5" width="2.4" height="2.4" fill="#4a5f6f"/>
          </pattern>
          <pattern id="wood" width="4" height="2" patternUnits="userSpaceOnUse">
            <rect width="4" height="2" fill="#8b6914"/>
            <line x1="0" y1="1" x2="4" y2="1" stroke="#7a5a10" strokeWidth="0.3"/>
          </pattern>
          <linearGradient id="glass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#87ceeb" stopOpacity="0.3"/>
            <stop offset="100%" stopColor="#4a90d9" stopOpacity="0.1"/>
          </linearGradient>
        </defs>

        {/* Main floor */}
        <rect x="2" y="8" width="96" height="90" fill="url(#floor)" rx="1"/>

        {/* PEARSON HARDMAN sign */}
        <rect x="25" y="1" width="50" height="6" fill="#1a1a2e" stroke="#c9a227" strokeWidth="0.5" rx="1"/>
        <text x="50" y="5" fontSize="3" fill="#c9a227" textAnchor="middle" fontWeight="bold">PEARSON HARDMAN</text>

        {/* Harvey's Corner Office */}
        <rect x="75" y="8" width="23" height="25" fill="#2a3a4a" stroke="#c9a227" strokeWidth="0.3"/>
        <rect x="77" y="10" width="19" height="8" fill="url(#glass)"/>
        <rect x="82" y="20" width="12" height="6" fill="url(#wood)"/>
        <circle cx="88" cy="23" r="1.5" fill="#333"/>
        <text x="88" y="31" fontSize="1.8" fill="#c9a227" textAnchor="middle">HARVEY</text>

        {/* Donna's Desk */}
        <rect x="65" y="22" width="8" height="5" fill="url(#wood)"/>
        <circle cx="69" cy="24.5" r="1" fill="#333"/>
        <text x="69" y="29" fontSize="1.2" fill="#dc2626" textAnchor="middle">Donna</text>

        {/* Louis's Office */}
        <rect x="75" y="58" width="23" height="22" fill="#2a3a4a" stroke="#7c3aed" strokeWidth="0.3"/>
        <rect x="82" y="65" width="12" height="6" fill="url(#wood)"/>
        <circle cx="88" cy="68" r="1.5" fill="#333"/>
        <text x="88" y="78" fontSize="1.8" fill="#7c3aed" textAnchor="middle">LOUIS</text>

        {/* Bullpen */}
        <rect x="38" y="42" width="32" height="28" fill="#354555" stroke="#4a5f6f" strokeWidth="0.2" rx="1"/>
        {[0, 1, 2].map(row => (
          [0, 1, 2].map(col => (
            <g key={`desk-${row}-${col}`}>
              <rect x={41 + col * 10} y={45 + row * 8} width="7" height="4" fill="url(#wood)"/>
              <circle cx={44.5 + col * 10} cy={47 + row * 8} r="0.8" fill="#333"/>
            </g>
          ))
        ))}
        <text x="54" y="72" fontSize="1.5" fill="#666" textAnchor="middle">BULLPEN</text>

        {/* Conference Room */}
        <rect x="3" y="35" width="28" height="18" fill="#2a3a4a" stroke="#4a5f6f" strokeWidth="0.3"/>
        <ellipse cx="17" cy="44" rx="10" ry="4" fill="url(#wood)"/>
        <text x="17" y="51" fontSize="1.5" fill="#666" textAnchor="middle">CONFERENCE</text>

        {/* Library */}
        <rect x="3" y="60" width="28" height="28" fill="#253545" stroke="#4a5f6f" strokeWidth="0.2"/>
        {[0, 1, 2, 3].map(i => (
          <rect key={`shelf-${i}`} x={5 + i * 6.5} y="62" width="5" height="22" fill="#5c4033"/>
        ))}
        <text x="17" y="90" fontSize="1.5" fill="#666" textAnchor="middle">LIBRARY</text>

        {/* Kitchen */}
        <rect x="38" y="75" width="15" height="13" fill="#354555" stroke="#4a5f6f" strokeWidth="0.2"/>
        <text x="45.5" y="85" fontSize="2" fill="#666" textAnchor="middle">☕</text>

        {/* File Room */}
        <rect x="58" y="75" width="12" height="13" fill="#253545" stroke="#4a5f6f" strokeWidth="0.2"/>
        <text x="64" y="85" fontSize="1.2" fill="#666" textAnchor="middle">FILES</text>

        {/* Reception */}
        <path d="M 8 15 Q 20 10 32 15 L 32 22 Q 20 17 8 22 Z" fill="#c9a227" stroke="#a08020" strokeWidth="0.3"/>
        <text x="20" y="28" fontSize="1.5" fill="#666" textAnchor="middle">RECEPTION</text>

        {/* File Cabinets - Central Area */}
        {FILE_CABINETS.map(cabinet => (
          <g key={cabinet.id} className="cursor-pointer">
            {/* Cabinet body */}
            <rect
              x={cabinet.x - 3}
              y={cabinet.y - 4}
              width="6"
              height="8"
              fill="#4a5568"
              stroke={cabinet.color}
              strokeWidth="0.4"
              rx="0.5"
            />
            {/* Drawers */}
            <rect x={cabinet.x - 2.5} y={cabinet.y - 3} width="5" height="2" fill="#2d3748" rx="0.2"/>
            <rect x={cabinet.x - 2.5} y={cabinet.y - 0.5} width="5" height="2" fill="#2d3748" rx="0.2"/>
            {/* Handles */}
            <circle cx={cabinet.x} cy={cabinet.y - 2} r="0.4" fill={cabinet.color}/>
            <circle cx={cabinet.x} cy={cabinet.y + 0.5} r="0.4" fill={cabinet.color}/>
            {/* Label */}
            <text x={cabinet.x} y={cabinet.y + 6} fontSize="1.3" fill={cabinet.color} textAnchor="middle" fontWeight="bold">
              {cabinet.name}
            </text>
          </g>
        ))}
      </svg>

      {/* Characters */}
      {characters.map(char => (
        <GameCharacter
          key={char.id}
          character={char}
          isSelected={selectedChar === char.id}
          onClick={() => handleCharClick(char.id)}
        />
      ))}

      {/* Floating Chat Panel - attached to selected character */}
      {selectedCharData && (
        <div
          className="absolute z-50 transition-all duration-300"
          style={{
            left: `calc(${selectedCharData.position.x}% + 40px)`,
            top: '10%',
            maxHeight: '80vh',
          }}
        >
          <div
            className="bg-gray-900/98 rounded-xl shadow-2xl border-2 w-[500px] flex flex-col"
            style={{ borderColor: selectedCharData.suitColor, maxHeight: '80vh' }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 rounded-t-lg shrink-0"
              style={{ background: selectedCharData.suitColor }}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white text-sm font-bold">
                  {selectedCharData.name[0]}
                </div>
                <div>
                  <div className="text-base font-bold text-white">{selectedCharData.name}</div>
                  <div className="text-xs text-white/70">{selectedCharData.title}</div>
                </div>
              </div>
              <button
                onClick={() => {
                  setSelectedChar(null)
                  closeDialog()
                  setDemoState({ isActive: false, phase: 'thinking', thinkingExpanded: true, searchResults: 0, typedResponse: '' })
                }}
                className="text-white/70 hover:text-white p-1"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px] max-h-[400px]">
              {/* Regular messages */}
              {session?.messages.map((msg, i) => (
                <div
                  key={i}
                  className={`text-sm p-3 rounded-xl ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white ml-12'
                      : 'bg-gray-700/80 text-white mr-4'
                  }`}
                  dir="rtl"
                >
                  {msg.content}
                </div>
              ))}

              {/* Demo Mode UI */}
              {demoState.isActive && (
                <div className="space-y-3" dir="rtl">
                  {/* Thinking Section */}
                  <div className="bg-amber-900/30 rounded-xl border border-amber-600/30 overflow-hidden">
                    <button
                      onClick={() => setDemoState(prev => ({ ...prev, thinkingExpanded: !prev.thinkingExpanded }))}
                      className="w-full flex items-center justify-between px-4 py-2 text-amber-400 hover:bg-amber-900/20"
                    >
                      <div className="flex items-center gap-2">
                        <Brain size={16} className={demoState.phase === 'thinking' ? 'animate-pulse' : ''} />
                        <span className="text-sm font-medium">תהליך חשיבה</span>
                      </div>
                      {demoState.thinkingExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <div
                      className={`transition-all duration-500 overflow-hidden ${
                        demoState.thinkingExpanded ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
                      }`}
                    >
                      <div className="px-4 pb-3 text-xs text-amber-200/70 whitespace-pre-wrap">
                        {DEMO_THINKING}
                      </div>
                    </div>
                  </div>

                  {/* Search Step */}
                  {(demoState.phase === 'searching' || demoState.phase === 'synthesizing' || demoState.phase === 'done') && (
                    <div className="bg-blue-900/30 rounded-xl border border-blue-600/30 p-3">
                      <div className="flex items-center gap-2 text-blue-400 mb-2">
                        <Search size={16} className={demoState.phase === 'searching' ? 'animate-bounce' : ''} />
                        <span className="text-sm font-medium">חיפוש באינטרנט</span>
                      </div>
                      <div className="bg-gray-800/50 rounded-lg p-2 text-xs text-gray-300 font-mono">
                        {DEMO_SEARCH_QUERY}
                      </div>
                      {demoState.searchResults > 0 && (
                        <div className="mt-2 text-xs text-blue-300">
                          ✓ נמצאו {demoState.searchResults} תוצאות
                        </div>
                      )}
                    </div>
                  )}

                  {/* Synthesizing indicator */}
                  {demoState.phase === 'synthesizing' && (
                    <div className="flex items-center gap-2 text-purple-400 px-2">
                      <Sparkles size={16} className="animate-spin" />
                      <span className="text-sm">מסנתז תשובה מפורטת...</span>
                    </div>
                  )}

                  {/* Response */}
                  {demoState.phase === 'done' && demoState.typedResponse && (
                    <div className="bg-gray-700/60 rounded-xl p-4 text-sm text-white prose prose-invert prose-sm max-w-none">
                      <div
                        className="whitespace-pre-wrap"
                        dangerouslySetInnerHTML={{
                          __html: demoState.typedResponse
                            .replace(/## (.*)/g, '<h2 class="text-lg font-bold text-amber-400 mt-4 mb-2">$1</h2>')
                            .replace(/### (.*)/g, '<h3 class="text-base font-semibold text-amber-300 mt-3 mb-1">$1</h3>')
                            .replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>')
                            .replace(/• /g, '<span class="text-amber-400">• </span>')
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Normal loading indicator */}
              {isLoading && !demoState.isActive && (
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Loader2 size={16} className="animate-spin" />
                  {selectedCharData.name} מקליד...
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-3 border-t border-gray-700 shrink-0">
              <div className="flex gap-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={`דבר עם ${selectedCharData.name}...`}
                  className="flex-1 bg-gray-800 text-white text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2"
                  style={{ '--tw-ring-color': selectedCharData.suitColor } as React.CSSProperties}
                  dir="rtl"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!chatInput.trim() || isLoading || demoState.isActive}
                  className="p-3 rounded-xl text-white disabled:opacity-50 transition-all hover:scale-105"
                  style={{ background: selectedCharData.suitColor }}
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Arrow pointing to character */}
          <div
            className="absolute -left-3 top-20 w-0 h-0"
            style={{
              borderTop: '12px solid transparent',
              borderBottom: '12px solid transparent',
              borderRight: `12px solid ${selectedCharData.suitColor}`,
            }}
          />
        </div>
      )}

      {/* Minimal Status Line - one line only */}
      {notifications.length > 0 && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40">
          <div className="bg-black/90 text-amber-400 px-4 py-1.5 rounded-full text-sm font-mono">
            {notifications[notifications.length - 1]}
          </div>
        </div>
      )}

      {/* Status Bar */}
      <div className="absolute bottom-4 left-4 bg-black/80 px-4 py-2 rounded-lg flex items-center gap-4">
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        <span className="text-xs text-white/70">
          {isConnected ? 'מחובר לשרת' : 'לא מחובר'}
        </span>
        <span className="text-xs text-white/50">|</span>
        <span className="text-xs text-white/70">לחץ על דמות כדי לדבר</span>
      </div>

      {/* Title */}
      <div className="absolute top-4 right-4 text-right">
        <h1 className="text-xl font-bold text-[#c9a227]">THE FIRM</h1>
        <p className="text-xs text-white/50">Suits Agent System v2</p>
      </div>

      {/* Side Panel - Delegation Flow View */}
      {sidePanelMode && delegationFlow.isActive && (
        <div className="absolute right-0 top-0 h-full w-96 bg-gray-900/98 border-l-2 border-amber-500/50 z-50 flex flex-col">
          {/* Panel Header */}
          <div className="bg-gradient-to-r from-amber-600 to-amber-700 px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <Brain size={20} />
              <span className="font-bold">זרימת עבודה</span>
            </div>
            <button
              onClick={() => {
                setSidePanelMode(false)
                setDelegationFlow(prev => ({ ...prev, isActive: false }))
              }}
              className="text-white/70 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Flow Steps */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4" dir="rtl">
            {/* Step 1: Original Agent Thinking */}
            <div className={`p-4 rounded-xl border-2 transition-all ${
              delegationFlow.phase === 'thinking'
                ? 'border-amber-500 bg-amber-900/30'
                : 'border-gray-600 bg-gray-800/50'
            }`}>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center text-white font-bold">
                  {CHARACTERS_CONFIG.find(c => c.id === delegationFlow.fromAgent)?.name[0] || 'H'}
                </div>
                <span className="font-bold text-amber-400">
                  {CHARACTERS_CONFIG.find(c => c.id === delegationFlow.fromAgent)?.name} חושב...
                </span>
                {delegationFlow.phase === 'thinking' && (
                  <Loader2 size={16} className="animate-spin text-amber-400" />
                )}
              </div>
              <p className="text-sm text-gray-300">{delegationFlow.thinkingText}</p>
            </div>

            {/* Step 2: Delegation */}
            {(delegationFlow.phase === 'delegating' || delegationFlow.phase === 'working' || delegationFlow.phase === 'done') && (
              <div className={`p-4 rounded-xl border-2 transition-all ${
                delegationFlow.phase === 'delegating'
                  ? 'border-blue-500 bg-blue-900/30'
                  : 'border-gray-600 bg-gray-800/50'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <ArrowRight size={20} className="text-blue-400" />
                  <span className="font-bold text-blue-400">מעביר למייק</span>
                  {delegationFlow.phase === 'delegating' && (
                    <Loader2 size={16} className="animate-spin text-blue-400" />
                  )}
                </div>
                <p className="text-sm text-gray-300">"{delegationFlow.task}"</p>
              </div>
            )}

            {/* Step 3: Mike Working */}
            {(delegationFlow.phase === 'working' || delegationFlow.phase === 'done') && (
              <div className={`p-4 rounded-xl border-2 transition-all ${
                delegationFlow.phase === 'working'
                  ? 'border-green-500 bg-green-900/30 animate-pulse'
                  : 'border-gray-600 bg-gray-800/50'
              }`}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">
                    M
                  </div>
                  <span className="font-bold text-green-400">Mike חוקר</span>
                  {delegationFlow.phase === 'working' && (
                    <Search size={16} className="animate-bounce text-green-400" />
                  )}
                </div>
                <div className="space-y-2 text-sm text-gray-300">
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${delegationFlow.phase === 'done' ? 'bg-green-500' : 'bg-yellow-500 animate-pulse'}`} />
                    <span>סורק מאגרי מידע...</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${delegationFlow.phase === 'done' ? 'bg-green-500' : 'bg-gray-500'}`} />
                    <span>מנתח תקדימים...</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${delegationFlow.phase === 'done' ? 'bg-green-500' : 'bg-gray-500'}`} />
                    <span>מכין סיכום...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Done */}
            {delegationFlow.phase === 'done' && (
              <div className="p-4 rounded-xl border-2 border-green-500 bg-green-900/30">
                <div className="flex items-center gap-2 mb-2">
                  <Check size={20} className="text-green-400" />
                  <span className="font-bold text-green-400">הושלם!</span>
                </div>
                <p className="text-sm text-gray-300">המחקר מוכן. לחץ על Mike לצפייה בתוצאות.</p>
                <button
                  onClick={() => {
                    setSelectedChar('mike-ross')
                    openDialog('mike-ross')
                    setSidePanelMode(false)
                  }}
                  className="mt-3 w-full bg-green-600 hover:bg-green-500 text-white py-2 rounded-lg transition-all"
                >
                  צפה בתוצאות
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Permission Request - Claude Code Style */}
      {permissionRequest.isActive && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-50">
          <div className="bg-gray-900 border border-amber-500/50 rounded-lg p-4 shadow-2xl min-w-[400px]" dir="rtl">
            <div className="flex items-center gap-2 text-amber-400 mb-2">
              <Lock size={16} />
              <span className="font-bold">{permissionRequest.characterName} מבקש גישה ל-{permissionRequest.cabinetName}</span>
            </div>
            <p className="text-xs text-gray-400 mb-3">
              📁 {permissionRequest.cabinetPath} • לקריאת קבצי פרויקט
            </p>
            <div className="flex gap-4 text-xs font-mono">
              <button
                onClick={() => {
                  setPermissionRequest(prev => ({ ...prev, isActive: false }))
                  setNotifications([`✓ גישה אושרה`])
                }}
                className="text-green-400 hover:text-green-300"
              >
                [1] אשר
              </button>
              <button
                onClick={() => {
                  setPermissionRequest(prev => ({ ...prev, isActive: false }))
                  setNotifications([`✓ גישה אושרה תמיד`])
                }}
                className="text-blue-400 hover:text-blue-300"
              >
                [2] אשר תמיד
              </button>
              <button
                onClick={() => {
                  setPermissionRequest(prev => ({ ...prev, isActive: false }))
                  setNotifications([`✗ גישה נדחתה`])
                }}
                className="text-red-400 hover:text-red-300"
              >
                [3] דחה
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function GameCharacter({
  character,
  isSelected,
  onClick,
}: {
  character: GameCharacter
  isSelected: boolean
  onClick: () => void
}) {
  const [bobFrame, setBobFrame] = useState(0)

  useEffect(() => {
    if (character.status === 'walking') {
      const interval = setInterval(() => setBobFrame(f => (f + 1) % 4), 120)
      return () => clearInterval(interval)
    }
  }, [character.status])

  const bob = character.status === 'walking' ? [0, -1, 0, 1][bobFrame] : 0

  return (
    <div
      className="absolute cursor-pointer transition-all duration-100"
      style={{
        left: `${character.position.x}%`,
        top: `${character.position.y}%`,
        transform: `translate(-50%, -50%) scale(${isSelected ? 1.3 : 1})`,
        zIndex: Math.floor(character.position.y) + (isSelected ? 100 : 0),
        filter: isSelected ? `drop-shadow(0 0 10px ${character.suitColor})` : 'none',
      }}
      onClick={onClick}
    >
      <svg width="36" height="54" viewBox="0 0 36 54" style={{ transform: `translateY(${bob}px)` }}>
        {/* Shadow */}
        <ellipse cx="18" cy="52" rx="10" ry="2" fill="rgba(0,0,0,0.4)"/>

        {/* Legs */}
        <rect x="10" y="36" width="6" height="14" fill="#1a1a2a" rx="1"/>
        <rect x="20" y="36" width="6" height="14" fill="#1a1a2a" rx="1"/>

        {/* Body */}
        <rect x="7" y="20" width="22" height="18" fill={character.suitColor} rx="2"/>
        <path d="M 14 20 L 18 28 L 22 20" fill="none" stroke="#fff" strokeWidth="1" opacity="0.2"/>

        {/* Tie */}
        {character.tieColor !== 'none' && (
          <>
            <rect x="16" y="22" width="4" height="10" fill={character.tieColor} rx="1"/>
            <polygon points="16,32 20,32 18,36" fill={character.tieColor}/>
          </>
        )}

        {/* Collar */}
        <rect x="14" y="20" width="8" height="3" fill="#fff" rx="1"/>

        {/* Arms */}
        <rect x="3" y="22" width="5" height="12" fill={character.suitColor} rx="2"/>
        <rect x="28" y="22" width="5" height="12" fill={character.suitColor} rx="2"/>
        <rect x="3" y="32" width="5" height="4" fill={character.skinColor} rx="1"/>
        <rect x="28" y="32" width="5" height="4" fill={character.skinColor} rx="1"/>

        {/* Head */}
        <rect x="9" y="2" width="18" height="18" fill={character.skinColor} rx="3"/>

        {/* Hair */}
        <rect x="9" y="2" width="18" height="7" fill={character.hairColor} rx="3"/>
        {character.hairColor === '#c45a3b' && (
          <>
            <rect x="5" y="5" width="5" height="12" fill={character.hairColor} rx="2"/>
            <rect x="26" y="5" width="5" height="12" fill={character.hairColor} rx="2"/>
          </>
        )}

        {/* Eyes */}
        <rect x="12" y="9" width="4" height="4" fill="#fff" rx="1"/>
        <rect x="20" y="9" width="4" height="4" fill="#fff" rx="1"/>
        <rect x="13" y="10" width="2" height="2" fill={character.eyeColor}/>
        <rect x="21" y="10" width="2" height="2" fill={character.eyeColor}/>

        {/* Mouth */}
        <rect x="15" y="15" width="6" height="2" fill="#c9a0a0" rx="1"/>

        {/* Selection ring */}
        {isSelected && (
          <circle cx="18" cy="27" r="24" fill="none" stroke={character.suitColor} strokeWidth="2" strokeDasharray="4 2" opacity="0.6">
            <animateTransform attributeName="transform" type="rotate" from="0 18 27" to="360 18 27" dur="3s" repeatCount="indefinite"/>
          </circle>
        )}
      </svg>

      {/* Name label */}
      <div
        className="absolute -bottom-5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded text-xs font-bold whitespace-nowrap"
        style={{
          background: isSelected ? character.suitColor : 'rgba(0,0,0,0.7)',
          color: '#fff',
        }}
      >
        {character.name}
      </div>

      {/* Status indicator */}
      {character.status === 'talking' && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-lg">💬</div>
      )}
      {character.status === 'walking' && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-lg">🚶</div>
      )}
    </div>
  )
}
