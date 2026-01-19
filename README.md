# Suits Agent System

מערכת ניהול סוכני AI עם ממשק ויזואלי בהשראת סדרת Suits.

## מבנה הפרויקט

```
suits-agents/
├── docs/
│   └── ARCHITECTURE.md          # מסמך ארכיטקטורה מפורט
├── data/
│   └── agents/                   # הגדרות JSON לכל דמות
│       ├── harvey.json
│       ├── mike.json
│       ├── donna.json
│       ├── louis.json
│       └── rachel.json
└── packages/
    ├── ui/                       # React Frontend
    └── server/                   # Node.js Backend
```

## התקנה

```bash
cd suits-agents
npm install
```

## הרצה

### הרצה מלאה (UI + Server)
```bash
npm run dev
```

### הרצה נפרדת
```bash
# Terminal 1 - Server
npm run dev:server

# Terminal 2 - UI
npm run dev:ui
```

### כתובות
- **UI**: http://localhost:3000
- **Server**: http://localhost:4000
- **API Health**: http://localhost:4000/api/health

## הדמויות

| דמות | תפקיד | מומחיות |
|------|-------|---------|
| **Harvey Specter** | Senior Partner | אסטרטגיה, משא ומתן, ניהול משברים |
| **Mike Ross** | Legal Analyst | מחקר משפטי, ניתוח תקדימים |
| **Donna Paulsen** | Office Manager | תיאום, מידע, ניהול אנשים |
| **Louis Litt** | Regulation Expert | רגולציה, קומפליינס, דיני מס |
| **Rachel Zane** | Legal Research | ניסוח משפטי, מחקר, כתיבה |

## איך זה עובד

1. **UI** - מציג את הדמויות כקלפים, לחיצה פותחת חלון שיחה
2. **WebSocket** - תקשורת בזמן אמת בין UI לשרת
3. **Server** - מנהל את הסוכנים, הקונטקסט, והתקשורת עם Claude
4. **Claude Code Bridge** - מתרגם בקשות לפקודות Claude Code CLI

## API Endpoints

```
GET  /api/agents          # רשימת כל הסוכנים
GET  /api/agents/:id      # סוכן ספציפי
GET  /api/chat/:agentId/history  # היסטוריית שיחה
GET  /api/health          # בדיקת תקינות
```

## WebSocket Events

### Client → Server
- `agent:select` - בחירת סוכן
- `chat:message` - שליחת הודעה
- `chat:typing` - אינדיקציית הקלדה

### Server → Client
- `chat:response` - תגובת הסוכן
- `chat:stream` - סטרימינג של תגובה
- `agent:status` - עדכון סטטוס סוכן
- `chat:delegation` - הפניה לסוכן אחר

## תלויות עיקריות

### UI
- React 18
- TypeScript
- Tailwind CSS
- Zustand (state management)
- Socket.io-client

### Server
- Express
- Socket.io
- better-sqlite3
- TypeScript

## דרישות מערכת

- Node.js 20+
- npm 9+
- Claude Code CLI (להרצה מלאה עם LLM)

## מצב Offline

המערכת תעבוד גם ללא שרת - תוצג UI עם תגובות מוקאפ.
