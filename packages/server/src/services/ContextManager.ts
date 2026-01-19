import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import type { Session, Message, SessionContext } from '../types/index.js';

export class ContextManager {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.initializeDatabase();
  }

  private initializeDatabase(): void {
    // Sessions table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        agent_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        is_active INTEGER DEFAULT 1,
        context TEXT DEFAULT '{}'
      )
    `);

    // Messages table
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        agent_id TEXT NOT NULL,
        role TEXT NOT NULL,
        content TEXT NOT NULL,
        timestamp TEXT NOT NULL,
        metadata TEXT DEFAULT '{}',
        FOREIGN KEY (session_id) REFERENCES sessions(id)
      )
    `);

    // Create indexes
    this.db.exec(`
      CREATE INDEX IF NOT EXISTS idx_messages_session ON messages(session_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_agent ON sessions(agent_id);
      CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
    `);

    console.log('[ContextManager] Database initialized');
  }

  // Session Management
  createSession(agentId: string, userId: string): Session {
    const session: Session = {
      id: uuidv4(),
      agentId,
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
      isActive: true,
      context: {
        activeTopics: [],
        mentionedEntities: [],
        currentTask: null,
        delegationChain: [],
      },
    };

    const stmt = this.db.prepare(`
      INSERT INTO sessions (id, agent_id, user_id, created_at, updated_at, is_active, context)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      session.id,
      session.agentId,
      session.userId,
      session.createdAt.toISOString(),
      session.updatedAt.toISOString(),
      session.isActive ? 1 : 0,
      JSON.stringify(session.context)
    );

    console.log(`[ContextManager] Created session: ${session.id} for agent: ${agentId}`);
    return session;
  }

  getSession(sessionId: string): Session | null {
    const stmt = this.db.prepare('SELECT * FROM sessions WHERE id = ?');
    const row = stmt.get(sessionId) as Record<string, unknown> | undefined;

    if (!row) return null;

    return {
      id: row.id as string,
      agentId: row.agent_id as string,
      userId: row.user_id as string,
      createdAt: new Date(row.created_at as string),
      updatedAt: new Date(row.updated_at as string),
      isActive: Boolean(row.is_active),
      context: JSON.parse(row.context as string) as SessionContext,
    };
  }

  getOrCreateSession(agentId: string, userId: string): Session {
    // Try to find an active session
    const stmt = this.db.prepare(`
      SELECT * FROM sessions
      WHERE agent_id = ? AND user_id = ? AND is_active = 1
      ORDER BY updated_at DESC
      LIMIT 1
    `);
    const row = stmt.get(agentId, userId) as Record<string, unknown> | undefined;

    if (row) {
      return {
        id: row.id as string,
        agentId: row.agent_id as string,
        userId: row.user_id as string,
        createdAt: new Date(row.created_at as string),
        updatedAt: new Date(row.updated_at as string),
        isActive: Boolean(row.is_active),
        context: JSON.parse(row.context as string) as SessionContext,
      };
    }

    return this.createSession(agentId, userId);
  }

  updateSessionContext(sessionId: string, context: Partial<SessionContext>): void {
    const session = this.getSession(sessionId);
    if (!session) return;

    const newContext = { ...session.context, ...context };

    const stmt = this.db.prepare(`
      UPDATE sessions
      SET context = ?, updated_at = ?
      WHERE id = ?
    `);

    stmt.run(JSON.stringify(newContext), new Date().toISOString(), sessionId);
  }

  // Message Management
  addMessage(
    sessionId: string,
    agentId: string,
    role: 'user' | 'agent' | 'system',
    content: string,
    metadata?: Record<string, unknown>
  ): Message {
    const message: Message = {
      id: uuidv4(),
      sessionId,
      agentId,
      role,
      content,
      timestamp: new Date(),
      metadata,
    };

    const stmt = this.db.prepare(`
      INSERT INTO messages (id, session_id, agent_id, role, content, timestamp, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      message.id,
      message.sessionId,
      message.agentId,
      message.role,
      message.content,
      message.timestamp.toISOString(),
      JSON.stringify(message.metadata || {})
    );

    // Update session timestamp
    this.db.prepare('UPDATE sessions SET updated_at = ? WHERE id = ?')
      .run(new Date().toISOString(), sessionId);

    return message;
  }

  getMessages(sessionId: string, limit = 50): Message[] {
    const stmt = this.db.prepare(`
      SELECT * FROM messages
      WHERE session_id = ?
      ORDER BY timestamp ASC
      LIMIT ?
    `);

    const rows = stmt.all(sessionId, limit) as Record<string, unknown>[];

    return rows.map(row => ({
      id: row.id as string,
      sessionId: row.session_id as string,
      agentId: row.agent_id as string,
      role: row.role as 'user' | 'agent' | 'system',
      content: row.content as string,
      timestamp: new Date(row.timestamp as string),
      metadata: JSON.parse(row.metadata as string),
    }));
  }

  getRecentMessages(sessionId: string, count = 10): Message[] {
    const stmt = this.db.prepare(`
      SELECT * FROM (
        SELECT * FROM messages
        WHERE session_id = ?
        ORDER BY timestamp DESC
        LIMIT ?
      ) ORDER BY timestamp ASC
    `);

    const rows = stmt.all(sessionId, count) as Record<string, unknown>[];

    return rows.map(row => ({
      id: row.id as string,
      sessionId: row.session_id as string,
      agentId: row.agent_id as string,
      role: row.role as 'user' | 'agent' | 'system',
      content: row.content as string,
      timestamp: new Date(row.timestamp as string),
      metadata: JSON.parse(row.metadata as string),
    }));
  }

  // Build context for LLM
  buildConversationContext(sessionId: string): string {
    const messages = this.getRecentMessages(sessionId, 10);

    if (messages.length === 0) return '';

    return messages
      .map(m => `${m.role === 'user' ? 'משתמש' : 'סוכן'}: ${m.content}`)
      .join('\n\n');
  }

  // Cleanup
  closeSession(sessionId: string): void {
    this.db.prepare('UPDATE sessions SET is_active = 0 WHERE id = ?').run(sessionId);
  }

  close(): void {
    this.db.close();
  }
}
