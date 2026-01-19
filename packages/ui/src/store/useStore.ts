import { create } from 'zustand';
import type { Agent, Message, ChatSession } from '../types/agent';
import socketService from '../services/socket';

// Agent data - fallback when server is not available
const fallbackAgents: Agent[] = [
  {
    id: 'harvey-specter',
    name: 'Harvey Specter',
    displayName: 'Harvey',
    role: 'Senior Partner',
    status: 'available',
    persona: {
      name: 'Harvey Specter',
      tagline: "I don't play the odds, I play the man.",
      taglineHebrew: 'אני לא משחק על הסיכויים, אני משחק על האדם.',
      background: 'עורך דין בכיר עם ניסיון של 15 שנה.',
      communicationStyle: {
        tone: 'confident',
        vocabulary: ['תשמע', 'בוא נהיה ברורים', 'זה מה שאנחנו הולכים לעשות'],
        speechPatterns: ['פתיחה ישירה וחדה'],
        hebrewStyle: 'עברית ישירה, חדה, בטוחה.',
      },
      selfDescription: 'אני Harvey Specter. אני לא עורך הדין הטוב ביותר כי אני עובד הכי קשה - אני הטוב ביותר כי אני יודע לקרוא אנשים ומצבים.',
      valueProposition: 'אסטרטגיה, משא ומתן, קבלת החלטות תחת לחץ.',
    },
    avatar: { initials: 'HS', color: '#1a365d', icon: 'briefcase' },
    quickActions: [
      { label: 'אסטרטגיה', prompt: 'אני צריך אסטרטגיה עבור', icon: 'chess' },
      { label: 'משא ומתן', prompt: 'עזור לי להתכונן למשא ומתן', icon: 'handshake' },
    ],
    canDelegateTo: ['mike-ross', 'rachel-zane', 'donna-paulsen'],
    reportsTo: null,
  },
  {
    id: 'mike-ross',
    name: 'Mike Ross',
    displayName: 'Mike',
    role: 'Legal Analyst',
    status: 'available',
    persona: {
      name: 'Mike Ross',
      tagline: 'I remember everything I read.',
      taglineHebrew: 'אני זוכר כל דבר שאני קורא.',
      background: 'אנליסט משפטי עם זיכרון פוטוגרפי.',
      communicationStyle: {
        tone: 'eager-analytical',
        vocabulary: ['רגע, יש לי משהו', 'זוכר שקראתי ש', 'מה אם'],
        speechPatterns: ['מתחיל בהתלהבות כשמוצא משהו'],
        hebrewStyle: 'עברית זורמת, נלהבת, מלאה במידע.',
      },
      selfDescription: 'אני Mike Ross. יש לי זיכרון פוטוגרפי - קראתי אלפי ספרים, מאמרים ופסקי דין, וזוכר כל מילה.',
      valueProposition: 'מחקר מהיר ומעמיק, ניתוח תקדימים, מציאת חורים בטיעונים.',
    },
    avatar: { initials: 'MR', color: '#2563eb', icon: 'book' },
    quickActions: [
      { label: 'מחקר', prompt: 'חקור את הנושא הבא', icon: 'search' },
      { label: 'תקדימים', prompt: 'מצא תקדימים רלוונטיים ל', icon: 'scale' },
    ],
    canDelegateTo: ['rachel-zane'],
    reportsTo: 'harvey-specter',
  },
  {
    id: 'donna-paulsen',
    name: 'Donna Paulsen',
    displayName: 'Donna',
    role: 'Office Manager',
    status: 'available',
    persona: {
      name: 'Donna Paulsen',
      tagline: "I'm Donna. I know everything.",
      taglineHebrew: 'אני דונה. אני יודעת הכל.',
      background: 'מנהלת המשרד ומקור הכוח האמיתי מאחורי הקלעים.',
      communicationStyle: {
        tone: 'confident-caring',
        vocabulary: ['אני יודעת', 'כבר טיפלתי בזה', 'תסמוך עליי'],
        speechPatterns: ['בטוחה ורגועה תמיד'],
        hebrewStyle: 'עברית חמה אך מקצועית.',
      },
      selfDescription: 'אני Donna Paulsen. אני יודעת מה אתה צריך לפני שאתה יודע.',
      valueProposition: 'תיאום, מידע, פתרון בעיות.',
    },
    avatar: { initials: 'DP', color: '#dc2626', icon: 'crown' },
    quickActions: [
      { label: 'תיאום', prompt: 'תאמי לי', icon: 'calendar' },
      { label: 'מידע', prompt: 'מה את יודעת על', icon: 'info' },
    ],
    canDelegateTo: ['mike-ross', 'rachel-zane'],
    reportsTo: null,
  },
  {
    id: 'louis-litt',
    name: 'Louis Litt',
    displayName: 'Louis',
    role: 'Regulation Expert',
    status: 'available',
    persona: {
      name: 'Louis Litt',
      tagline: 'The devil is in the details.',
      taglineHebrew: 'השטן מסתתר בפרטים הקטנים.',
      background: 'מומחה רגולציה, פרוצדורה וקומפליינס.',
      communicationStyle: {
        tone: 'precise-intense',
        vocabulary: ['בוא נדייק', 'לפי תקנה', 'טכנית'],
        speechPatterns: ['מדויק עד רמת הפסיק'],
        hebrewStyle: 'עברית מדויקת ופורמלית.',
      },
      selfDescription: 'אני Louis Litt. אני יודע כל תקנה, כל חוק, כל פסיק.',
      valueProposition: 'רגולציה, קומפליינס, מציאת פרצות חוקיות.',
    },
    avatar: { initials: 'LL', color: '#7c3aed', icon: 'shield' },
    quickActions: [
      { label: 'בדיקת תקינות', prompt: 'בדוק את התקינות של', icon: 'check' },
      { label: 'רגולציה', prompt: 'מה התקנות לגבי', icon: 'book' },
    ],
    canDelegateTo: ['rachel-zane'],
    reportsTo: null,
  },
  {
    id: 'rachel-zane',
    name: 'Rachel Zane',
    displayName: 'Rachel',
    role: 'Legal Research & Drafting',
    status: 'available',
    persona: {
      name: 'Rachel Zane',
      tagline: 'The words matter. Every single one.',
      taglineHebrew: 'המילים חשובות. כל אחת מהן.',
      background: 'מומחית מחקר משפטי וניסוח.',
      communicationStyle: {
        tone: 'professional-warm',
        vocabulary: ['הכנתי', 'אני ממליצה', 'הנוסח המוצע'],
        speechPatterns: ['מאורגנת ומובנית'],
        hebrewStyle: 'עברית צחה ומקצועית.',
      },
      selfDescription: 'אני Rachel Zane. אני לוקחת רעיונות מורכבים והופכת אותם למסמכים ברורים.',
      valueProposition: 'ניסוח, מחקר, ארגון מידע.',
    },
    avatar: { initials: 'RZ', color: '#059669', icon: 'pen' },
    quickActions: [
      { label: 'ניסוח', prompt: 'נסחי מסמך עבור', icon: 'edit' },
      { label: 'סיכום', prompt: 'סכמי את המידע הבא', icon: 'list' },
    ],
    canDelegateTo: [],
    reportsTo: 'mike-ross',
  },
];

interface StoreState {
  // Connection
  isConnected: boolean;
  connectionError: string | null;

  // Agents
  agents: Agent[];

  // Current chat
  activeAgentId: string | null;
  chatSessions: Record<string, ChatSession>;

  // UI state
  isDialogOpen: boolean;
  isLoading: boolean;
  isTyping: boolean;

  // Actions
  initialize: () => void;
  setAgents: (agents: Agent[]) => void;
  updateAgentStatus: (agentId: string, status: string) => void;
  setActiveAgent: (agentId: string | null) => void;
  openDialog: (agentId: string) => void;
  closeDialog: () => void;
  sendMessage: (content: string) => void;
  addMessage: (agentId: string, role: 'user' | 'agent', content: string) => void;
  setLoading: (loading: boolean) => void;
  setTyping: (typing: boolean) => void;
}

export const useStore = create<StoreState>((set, get) => ({
  isConnected: false,
  connectionError: null,
  agents: fallbackAgents,
  activeAgentId: null,
  chatSessions: {},
  isDialogOpen: false,
  isLoading: false,
  isTyping: false,

  initialize: () => {
    const socket = socketService.connect();

    socket.on('connect', () => {
      set({ isConnected: true, connectionError: null });
      console.log('[Store] Connected to server');
    });

    socket.on('disconnect', () => {
      set({ isConnected: false });
      console.log('[Store] Disconnected from server');
    });

    socket.on('connect_error', () => {
      set({ connectionError: 'לא ניתן להתחבר לשרת' });
    });

    // Handle agent status updates
    socketService.onAgentStatus(({ agentId, status }) => {
      get().updateAgentStatus(agentId, status);
    });

    // Handle responses
    socketService.onResponse(({ agentId, message, isComplete }) => {
      if (isComplete) {
        get().addMessage(agentId, 'agent', message);
        set({ isLoading: false, isTyping: false });
      }
    });

    // Handle typing indicator
    socketService.onTyping(({ agentId, isTyping }) => {
      const { activeAgentId } = get();
      if (agentId === activeAgentId) {
        set({ isTyping });
      }
    });

    // Handle session ready
    socketService.onSessionReady(({ agentId, messages }) => {
      const sessions = get().chatSessions;
      const formattedMessages: Message[] = (messages as { id: string; role: string; content: string; timestamp: string }[]).map(m => ({
        id: m.id,
        role: m.role as 'user' | 'agent',
        content: m.content,
        timestamp: new Date(m.timestamp),
        agentId,
      }));

      set({
        chatSessions: {
          ...sessions,
          [agentId]: {
            agentId,
            messages: formattedMessages,
            isActive: true,
          },
        },
      });
    });

    // Handle delegation
    socketService.onDelegation(({ toAgent }) => {
      // Could auto-switch to the delegated agent
      console.log(`[Store] Delegation to ${toAgent}`);
    });

    // Handle errors
    socketService.onError(({ message }) => {
      console.error('[Store] Error:', message);
      set({ isLoading: false, isTyping: false });
    });
  },

  setAgents: (agents) => set({ agents }),

  updateAgentStatus: (agentId, status) => {
    set(state => ({
      agents: state.agents.map(a =>
        a.id === agentId ? { ...a, status: status as 'available' | 'busy' | 'offline' } : a
      ),
    }));
  },

  setActiveAgent: (agentId) => set({ activeAgentId: agentId }),

  openDialog: (agentId) => {
    const sessions = get().chatSessions;
    const isFirstTime = !sessions[agentId];

    // Create local session if not exists
    if (isFirstTime) {
      const agent = get().agents.find(a => a.id === agentId);
      const welcomeMessage: Message = {
        id: `${agentId}-welcome`,
        role: 'agent',
        content: agent?.persona.selfDescription || '',
        timestamp: new Date(),
        agentId,
      };
      set({
        chatSessions: {
          ...sessions,
          [agentId]: {
            agentId,
            messages: [welcomeMessage],
            isActive: true,
          },
        },
      });
    }

    // Play intro audio for specific agents
    if (isFirstTime) {
      const audioMap: Record<string, string> = {
        'donna-paulsen': '/audio/donna-intro.mp3',
      };
      const audioSrc = audioMap[agentId];
      if (audioSrc) {
        const audio = new Audio(audioSrc);
        audio.volume = 0.7;
        audio.play().catch(err => console.log('Audio play blocked:', err));
      }
    }

    // Notify server
    if (socketService.isConnected()) {
      socketService.selectAgent(agentId);
    }

    set({ activeAgentId: agentId, isDialogOpen: true });
  },

  closeDialog: () => set({ isDialogOpen: false }),

  sendMessage: (content) => {
    const { activeAgentId, isConnected } = get();
    if (!activeAgentId) return;

    // Add user message immediately
    get().addMessage(activeAgentId, 'user', content);
    set({ isLoading: true });

    if (isConnected) {
      // Send via WebSocket
      socketService.sendMessage(activeAgentId, content);
    } else {
      // Fallback to mock response
      setTimeout(() => {
        const agent = get().agents.find(a => a.id === activeAgentId);
        const mockResponse = getMockResponse(activeAgentId, agent);
        get().addMessage(activeAgentId, 'agent', mockResponse);
        set({ isLoading: false });
      }, 1500);
    }
  },

  addMessage: (agentId, role, content) => {
    const { chatSessions } = get();
    const session = chatSessions[agentId];
    if (!session) return;

    const newMessage: Message = {
      id: `${Date.now()}-${role}`,
      role,
      content,
      timestamp: new Date(),
      agentId: role === 'agent' ? agentId : undefined,
    };

    set({
      chatSessions: {
        ...chatSessions,
        [agentId]: {
          ...session,
          messages: [...session.messages, newMessage],
        },
      },
    });
  },

  setLoading: (loading) => set({ isLoading: loading }),
  setTyping: (typing) => set({ isTyping: typing }),
}));

// Mock response generator for offline mode
function getMockResponse(agentId: string, agent?: Agent): string {
  if (!agent) return 'מצטער, לא מצאתי את הסוכן.';

  const responses: Record<string, string[]> = {
    'harvey-specter': [
      'תשמע, הנה מה שאנחנו הולכים לעשות. ראשית, אנחנו צריכים להבין מה הצד השני באמת רוצה.',
      'בוא נהיה ברורים - אני לא נכנס למצב בלי לדעת איך אני יוצא ממנו.',
    ],
    'mike-ross': [
      'רגע, יש לי משהו! קראתי על מקרה דומה לפני שבוע. תן לי לבדוק את הפרטים.',
      'מעניין. מה שאתה מתאר נשמע כמו תבנית שראיתי ב-3 תקדימים שונים.',
    ],
    'donna-paulsen': [
      'כבר חשבתי על זה. הנה מה שאנחנו צריכים לעשות.',
      'אני יודעת בדיוק למי לפנות בשביל זה. תן לי לטפל.',
    ],
    'louis-litt': [
      'לפני שממשיכים, יש כאן כמה נקודות רגולטוריות שחייבים לבדוק.',
      'טכנית, לפי התקנות... הפרטים הקטנים הם מה שמבדיל בין ניצחון לאסון.',
    ],
    'rachel-zane': [
      'הכנתי טיוטה ראשונית. יש לי כמה גרסאות - בוא נעבור עליהן.',
      'המחקר שעשיתי מראה תמונה מעניינת. אני אסכם את הנקודות העיקריות.',
    ],
  };

  const agentResponses = responses[agentId] || ['אני אטפל בזה.'];
  return agentResponses[Math.floor(Math.random() * agentResponses.length)];
}
