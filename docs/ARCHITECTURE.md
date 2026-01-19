# Suits Agent System - Architecture Document

## Overview

מערכת ניהול סוכני AI עם ממשק ויזואלי בהשראת סדרת Suits.
המערכת מאפשרת אינטראקציה עם סוכנים שונים דרך ממשק גרפי שנראה כמו קונסולת שליטה של משרד עורכי דין.

---

## 1. UI Architecture

### 1.1 Main Screen - "The Firm Dashboard"

```
┌─────────────────────────────────────────────────────────────────┐
│  PEARSON HARDMAN & ASSOCIATES                        [⚙️] [📊] │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                 │
│  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌────────┐│
│  │ HARVEY  │  │  MIKE   │  │ DONNA   │  │ LOUIS   │  │ RACHEL ││
│  │ SPECTER │  │  ROSS   │  │ PAULSEN │  │  LITT   │  │  ZANE  ││
│  │         │  │         │  │         │  │         │  │        ││
│  │ [ICON]  │  │ [ICON]  │  │ [ICON]  │  │ [ICON]  │  │ [ICON] ││
│  │         │  │         │  │         │  │         │  │        ││
│  │ Senior  │  │ Legal   │  │ Office  │  │ Regul.  │  │ Legal  ││
│  │ Partner │  │ Analyst │  │ Manager │  │ Expert  │  │Research││
│  │         │  │         │  │         │  │         │  │        ││
│  │ [CHAT]  │  │ [CHAT]  │  │ [CHAT]  │  │ [CHAT]  │  │ [CHAT] ││
│  └─────────┘  └─────────┘  └─────────┘  └─────────┘  └────────┘│
│                                                                 │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│  [Active Cases: 3]  [Pending Tasks: 7]  [Team Status: Online]   │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Dialog Window - "Case Room"

```
┌─────────────────────────────────────────────────────────────────┐
│  ◀ BACK                    HARVEY SPECTER              [📎] [X] │
│  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
│                                                                 │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │                                                            │ │
│  │  [AVATAR]  HARVEY SPECTER                                  │ │
│  │            Senior Partner | Strategy & Negotiation         │ │
│  │            "I don't play the odds, I play the man."        │ │
│  │                                                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ [Chat History]                                             │ │
│  │                                                            │ │
│  │ YOU: אני צריך אסטרטגיה למו"מ עם לקוח קשה                   │ │
│  │                                                            │ │
│  │ HARVEY: תשמע, אני לא נכנס למו"מ בלי לדעת בדיוק מה הצד     │ │
│  │ השני רוצה. לפני שאתה מדבר, אתה צריך להבין מה הם מפחדים    │ │
│  │ להפסיד. זה לא על מה שהם אומרים, זה על מה שהם לא אומרים.  │ │
│  │                                                            │ │
│  │ [Delegate to Mike] [Request Analysis]                      │ │
│  │                                                            │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Type your message...                            [📎] [SEND]│ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 1.3 Component Hierarchy

```
App
├── Header
│   ├── FirmLogo
│   ├── StatusBar
│   └── SettingsButton
├── MainDashboard
│   ├── AgentCardGrid
│   │   └── AgentCard (x5+)
│   │       ├── Avatar
│   │       ├── Name
│   │       ├── Role
│   │       ├── Status
│   │       └── QuickActions
│   └── TaskSummary
└── DialogWindow (Modal)
    ├── AgentHeader
    │   ├── BackButton
    │   ├── AgentInfo
    │   └── Actions
    ├── ChatHistory
    │   └── Message[]
    ├── QuickActions
    │   ├── DelegateButton
    │   └── RequestAnalysis
    └── InputArea
        ├── TextInput
        ├── AttachButton
        └── SendButton
```

---

## 2. Agent Architecture

### 2.1 Agent Structure

כל Agent במערכת מורכב משלוש שכבות:

```
┌─────────────────────────────────────┐
│           PERSONA LAYER             │  ← אישיות, סגנון דיבור, ערכים
├─────────────────────────────────────┤
│          CAPABILITY LAYER           │  ← יכולות, כלים, מומחיות
├─────────────────────────────────────┤
│           CONTEXT LAYER             │  ← זיכרון, היסטוריה, מצב
└─────────────────────────────────────┘
```

### 2.2 Agent Class Definition

```typescript
interface Agent {
  // Identity
  id: string;
  name: string;
  displayName: string;
  role: string;

  // Persona
  persona: Persona;

  // Capabilities
  capabilities: Capability[];
  tools: Tool[];
  knowledgeSources: KnowledgeSource[];

  // Context
  context: AgentContext;

  // Relationships
  canDelegateTo: string[];  // Agent IDs
  reportsTo: string | null;
  subordinates: string[];
}
```

### 2.3 Agent Hierarchy

```
                    ┌──────────────┐
                    │   JESSICA    │  (Managing Partner - Future)
                    │   PEARSON    │
                    └──────┬───────┘
                           │
          ┌────────────────┼────────────────┐
          │                │                │
    ┌─────┴─────┐   ┌─────┴─────┐   ┌─────┴─────┐
    │  HARVEY   │   │   LOUIS   │   │  DONNA    │
    │  SPECTER  │   │   LITT    │   │  PAULSEN  │
    │ (Partner) │   │ (Partner) │   │ (Manager) │
    └─────┬─────┘   └───────────┘   └───────────┘
          │
    ┌─────┴─────┐
    │   MIKE    │
    │   ROSS    │
    │ (Analyst) │
    └─────┬─────┘
          │
    ┌─────┴─────┐
    │  RACHEL   │
    │   ZANE    │
    │(Research) │
    └───────────┘
```

---

## 3. Persona Architecture

### 3.1 Persona Structure

```typescript
interface Persona {
  // Core Identity
  name: string;
  tagline: string;           // "I don't play the odds, I play the man."
  background: string;        // תיאור רקע קצר

  // Communication Style
  communicationStyle: {
    tone: string;            // "confident", "analytical", "warm"
    vocabulary: string[];    // מילים אופייניות
    speechPatterns: string[]; // דפוסי דיבור
    hebrewStyle: string;     // סגנון עברית
  };

  // Values & Motivations
  values: string[];          // ["winning", "loyalty", "excellence"]
  motivations: string[];
  fears: string[];

  // Expertise
  primaryExpertise: string[];
  secondaryExpertise: string[];

  // Behavioral Rules
  rules: PersonaRule[];

  // Self-Awareness
  selfDescription: string;   // "אני Harvey Specter..."
  valueProposition: string;  // "הערך שלי בצוות הוא..."
}

interface PersonaRule {
  trigger: string;           // מתי הכלל מופעל
  behavior: string;          // מה לעשות
  example: string;           // דוגמה
}
```

### 3.2 Persona Processing Flow

```
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ User Input   │───▶│ Persona      │───▶│ LLM with     │
│              │    │ Injection    │    │ System Prompt│
└──────────────┘    └──────────────┘    └──────┬───────┘
                                               │
┌──────────────┐    ┌──────────────┐    ┌──────▼───────┐
│ Styled       │◀───│ Style        │◀───│ Raw          │
│ Response     │    │ Filter       │    │ Response     │
└──────────────┘    └──────────────┘    └──────────────┘
```

---

## 4. Interaction Flow

### 4.1 Basic Conversation Flow

```
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌─────────┐
│  USER   │────▶│   UI    │────▶│ ROUTER  │────▶│  AGENT  │
│         │     │         │     │         │     │         │
└─────────┘     └─────────┘     └─────────┘     └────┬────┘
                                                     │
                                                     ▼
                                              ┌─────────────┐
                                              │ LLM Engine  │
                                              │ (Claude)    │
                                              └──────┬──────┘
                                                     │
┌─────────┐     ┌─────────┐     ┌─────────┐     ┌────▼────┐
│  USER   │◀────│   UI    │◀────│ STYLE   │◀────│RESPONSE │
│         │     │         │     │ FILTER  │     │         │
└─────────┘     └─────────┘     └─────────┘     └─────────┘
```

### 4.2 Delegation Flow

```
┌─────────┐                                      ┌─────────┐
│ Harvey  │ "Mike, תעשה ניתוח של המקרה הזה"     │  Mike   │
│         │─────────────────────────────────────▶│         │
└─────────┘                                      └────┬────┘
                                                     │
                                                     │ מבצע ניתוח
                                                     ▼
┌─────────┐                                      ┌─────────┐
│ Harvey  │ "הנה הניתוח, Harvey"                 │  Mike   │
│         │◀─────────────────────────────────────│         │
└─────────┘                                      └─────────┘
```

### 4.3 Task Execution Flow

```
1. USER → "Harvey, אני צריך חוות דעת משפטית"

2. HARVEY (Agent) →
   a. מזהה סוג משימה: "legal_opinion"
   b. בודק אם יכול לבצע לבד
   c. אם צריך עזרה: מפנה ל-Mike/Rachel

3. TASK ROUTER →
   a. מתרגם לפקודות Claude Code
   b. מפעיל כלים רלוונטיים (search, analyze, write)

4. RESPONSE →
   a. תוצאה גולמית מהכלים
   b. עיבוד לסגנון Harvey
   c. הצגה ב-UI
```

---

## 5. UI to CLI Connection

### 5.1 Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        BROWSER (UI)                         │
│  ┌─────────────────────────────────────────────────────┐   │
│  │                   React Application                  │   │
│  │  ┌─────────┐  ┌─────────┐  ┌─────────┐             │   │
│  │  │ Agent   │  │ Chat    │  │ Task    │             │   │
│  │  │ Cards   │  │ Window  │  │ Queue   │             │   │
│  │  └─────────┘  └─────────┘  └─────────┘             │   │
│  └──────────────────────┬──────────────────────────────┘   │
│                         │ WebSocket / HTTP                  │
└─────────────────────────┼───────────────────────────────────┘
                          │
┌─────────────────────────┼───────────────────────────────────┐
│                    LOCAL SERVER                              │
│  ┌──────────────────────▼──────────────────────────────┐   │
│  │                 Express/Fastify Server               │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────┐  │   │
│  │  │ Agent       │  │ Session     │  │ Command    │  │   │
│  │  │ Manager     │  │ Manager     │  │ Translator │  │   │
│  │  └─────────────┘  └─────────────┘  └────────────┘  │   │
│  └──────────────────────┬──────────────────────────────┘   │
│                         │                                   │
│  ┌──────────────────────▼──────────────────────────────┐   │
│  │              Claude Code CLI Interface               │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌────────────┐  │   │
│  │  │ Spawn       │  │ Stream      │  │ Result     │  │   │
│  │  │ Process     │  │ Handler     │  │ Parser     │  │   │
│  │  └─────────────┘  └─────────────┘  └────────────┘  │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 Command Translation

```typescript
// User message to CLI command mapping
interface CommandTranslation {
  userIntent: string;
  cliCommand: string;
  tools: string[];
}

// Example translations:
const translations: CommandTranslation[] = [
  {
    userIntent: "חפש מידע על",
    cliCommand: "claude --tool grep/glob",
    tools: ["Grep", "Glob", "Read"]
  },
  {
    userIntent: "כתוב קוד",
    cliCommand: "claude --tool edit/write",
    tools: ["Edit", "Write"]
  },
  {
    userIntent: "נתח את",
    cliCommand: "claude --tool read + analysis prompt",
    tools: ["Read", "Task"]
  }
];
```

### 5.3 Server API Endpoints

```
POST /api/chat
  body: { agentId, message, context }
  response: { response, actions, delegations }

GET /api/agents
  response: { agents: Agent[] }

GET /api/agent/:id
  response: { agent: Agent, history: Message[] }

POST /api/task
  body: { agentId, task, params }
  response: { taskId, status }

GET /api/task/:id
  response: { status, result }

WS /ws/chat/:agentId
  → Real-time chat streaming
```

---

## 6. Context Management

### 6.1 Context Structure

```typescript
interface AgentContext {
  // Session Context
  sessionId: string;
  conversationHistory: Message[];

  // Working Memory
  currentTask: Task | null;
  activeTopics: string[];
  mentionedEntities: Entity[];

  // Long-term Memory
  userPreferences: UserPreference[];
  pastInteractions: InteractionSummary[];
  learnedPatterns: Pattern[];

  // Shared Context
  teamContext: TeamContext;
  delegatedTasks: DelegatedTask[];
  receivedDelegations: DelegatedTask[];
}
```

### 6.2 Context Persistence

```
┌─────────────────────────────────────────────────────────┐
│                    CONTEXT STORAGE                       │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────┐  │
│  │   Session   │   │  Long-term  │   │   Shared    │  │
│  │   (Redis)   │   │  (SQLite)   │   │   (JSON)    │  │
│  └─────────────┘   └─────────────┘   └─────────────┘  │
│                                                         │
│  • Active chat     • User prefs     • Team tasks       │
│  • Current task    • Past sessions  • Delegations      │
│  • Temp state      • Learned info   • Shared docs      │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

### 6.3 Context Injection into Prompts

```typescript
function buildAgentPrompt(agent: Agent, userMessage: string): string {
  return `
# Agent Identity
You are ${agent.persona.name}, ${agent.role}.
${agent.persona.selfDescription}

# Communication Style
${agent.persona.communicationStyle.hebrewStyle}
Tone: ${agent.persona.communicationStyle.tone}
Key phrases: ${agent.persona.communicationStyle.vocabulary.join(', ')}

# Your Expertise
${agent.capabilities.map(c => `- ${c.name}: ${c.description}`).join('\n')}

# Current Context
Active topics: ${agent.context.activeTopics.join(', ')}
${agent.context.currentTask ? `Current task: ${agent.context.currentTask.description}` : ''}

# Recent Conversation
${agent.context.conversationHistory.slice(-5).map(m =>
  `${m.role}: ${m.content}`
).join('\n')}

# Team Context
${agent.context.teamContext.summary}

# User Message
${userMessage}

# Instructions
Respond as ${agent.persona.name}. Stay in character.
If you need to delegate, say who and why.
If you can help directly, do so in your style.
`;
}
```

---

## 7. Technology Stack

### 7.1 Frontend
- **Framework**: React 18 + TypeScript
- **Styling**: Tailwind CSS + Custom Theme
- **State**: Zustand or Redux Toolkit
- **Real-time**: WebSocket (socket.io-client)
- **Build**: Vite

### 7.2 Backend
- **Runtime**: Node.js 20+
- **Framework**: Express or Fastify
- **WebSocket**: socket.io
- **Process Management**: child_process (spawn)
- **Queue**: Bull (for task queue)

### 7.3 Storage
- **Session**: Redis or in-memory
- **Persistent**: SQLite or JSON files
- **Config**: YAML/JSON files

### 7.4 Integration
- **LLM**: Claude Code CLI
- **Tools**: MCP servers
- **Knowledge**: Pinecone (via MCP)

---

## 8. File Structure

```
suits-agents/
├── docs/
│   ├── ARCHITECTURE.md
│   └── PERSONAS.md
├── data/
│   ├── agents/
│   │   ├── harvey.json
│   │   ├── mike.json
│   │   ├── donna.json
│   │   ├── louis.json
│   │   └── rachel.json
│   └── config/
│       └── settings.json
├── packages/
│   ├── ui/                    # React Frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── Dashboard/
│   │   │   │   ├── AgentCard/
│   │   │   │   ├── ChatWindow/
│   │   │   │   └── common/
│   │   │   ├── hooks/
│   │   │   ├── store/
│   │   │   ├── styles/
│   │   │   └── App.tsx
│   │   └── package.json
│   ├── server/                # Backend Server
│   │   ├── src/
│   │   │   ├── routes/
│   │   │   ├── services/
│   │   │   │   ├── AgentManager.ts
│   │   │   │   ├── ClaudeCodeBridge.ts
│   │   │   │   └── ContextManager.ts
│   │   │   └── index.ts
│   │   └── package.json
│   └── core/                  # Shared Logic
│       ├── src/
│       │   ├── types/
│       │   ├── agents/
│       │   └── utils/
│       └── package.json
└── package.json               # Monorepo root
```

---

## 9. Security Considerations

1. **Input Sanitization**: כל קלט מהמשתמש עובר sanitization
2. **Rate Limiting**: הגבלת קצב בקשות לכל agent
3. **Context Isolation**: כל session מבודד
4. **Command Validation**: אין הרצה ישירה של פקודות shell מהמשתמש

---

## 10. Future Extensions

1. **Jessica Pearson** - Managing Partner agent
2. **Custom Agents** - יצירת דמויות מותאמות אישית
3. **Team Workflows** - תהליכי עבודה מורכבים
4. **Voice Interface** - דיבור עם הדמויות
5. **Mobile App** - אפליקציה לנייד
