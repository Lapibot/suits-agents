import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

import { AgentManager } from './services/AgentManager.js';
import { ClaudeCodeBridge } from './services/ClaudeCodeBridge.js';
import { ContextManager } from './services/ContextManager.js';
import { CommandTranslator } from './services/CommandTranslator.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Configuration
const PORT = process.env.PORT || 4000;
const AGENTS_DIR = join(__dirname, '../../../data/agents');
const DB_PATH = join(__dirname, '../../../data/suits-agents.db');

// Initialize services
console.log('Initializing Suits Agent System...');
console.log(`Agents directory: ${AGENTS_DIR}`);
console.log(`Database path: ${DB_PATH}`);

const agentManager = new AgentManager(AGENTS_DIR);
const contextManager = new ContextManager(DB_PATH);
const claudeBridge = new ClaudeCodeBridge(agentManager);
const commandTranslator = new CommandTranslator(agentManager);

// Express app
const app = express();
app.use(cors());
app.use(express.json());

// HTTP Server
const httpServer = createServer(app);

// Socket.IO
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    methods: ['GET', 'POST'],
  },
});

// ==================== REST API ====================

// Get all agents
app.get('/api/agents', (_req, res) => {
  const agents = agentManager.getAllAgents();
  const agentsWithStatus = agents.map(agent => ({
    ...agent,
    status: agentManager.getAgentStatus(agent.id),
  }));
  res.json({ agents: agentsWithStatus });
});

// Get single agent
app.get('/api/agents/:id', (req, res) => {
  const agent = agentManager.getAgent(req.params.id);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  res.json({
    agent: {
      ...agent,
      status: agentManager.getAgentStatus(agent.id),
    },
  });
});

// Get chat history
app.get('/api/chat/:agentId/history', (req, res) => {
  const { agentId } = req.params;
  const userId = req.query.userId as string || 'default-user';

  const session = contextManager.getOrCreateSession(agentId, userId);
  const messages = contextManager.getMessages(session.id);

  res.json({ sessionId: session.id, messages });
});

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    agents: agentManager.getAllAgents().length,
    timestamp: new Date().toISOString(),
  });
});

// ==================== WebSocket ====================

// Track connected users
const userSessions = new Map<string, { sessionId: string; agentId: string }>();

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);

  const userId = socket.handshake.query.userId as string || `user-${socket.id}`;

  // Select agent and load/create session
  socket.on('agent:select', async ({ agentId }) => {
    console.log(`[Socket] User ${userId} selected agent: ${agentId}`);

    const agent = agentManager.getAgent(agentId);
    if (!agent) {
      socket.emit('error', { message: 'Agent not found', code: 'AGENT_NOT_FOUND' });
      return;
    }

    // Get or create session
    const session = contextManager.getOrCreateSession(agentId, userId);
    userSessions.set(socket.id, { sessionId: session.id, agentId });

    // Load existing messages
    const messages = contextManager.getMessages(session.id);

    // If no messages, send welcome message
    if (messages.length === 0) {
      const welcomeMessage = contextManager.addMessage(
        session.id,
        agentId,
        'agent',
        agent.persona.selfDescription
      );
      socket.emit('chat:response', {
        agentId,
        message: agent.persona.selfDescription,
        messageId: welcomeMessage.id,
        isComplete: true,
      });
    }

    // Send session info
    socket.emit('session:ready', {
      sessionId: session.id,
      agentId,
      messages,
    });
  });

  // Handle chat message
  socket.on('chat:message', async ({ agentId, message }) => {
    console.log(`[Socket] Message to ${agentId}: ${message.substring(0, 50)}...`);

    const agent = agentManager.getAgent(agentId);
    if (!agent) {
      socket.emit('error', { message: 'Agent not found', code: 'AGENT_NOT_FOUND' });
      return;
    }

    // Get session
    const sessionInfo = userSessions.get(socket.id);
    const session = sessionInfo
      ? contextManager.getSession(sessionInfo.sessionId)
      : contextManager.getOrCreateSession(agentId, userId);

    if (!session) {
      socket.emit('error', { message: 'Session error', code: 'SESSION_ERROR' });
      return;
    }

    // Save user message
    contextManager.addMessage(session.id, agentId, 'user', message);

    // Set agent as busy
    agentManager.setAgentStatus(agentId, 'busy');
    io.emit('agent:status', { agentId, status: 'busy' });

    // Analyze intent
    const translatedCommand = commandTranslator.translate(message, agent);
    console.log(`[Socket] Translated command type: ${translatedCommand.type}`);
    if (translatedCommand.delegateTo) {
      console.log(`[Socket] Delegation target: ${translatedCommand.delegateTo}`);
    }

    // Handle delegation
    if (translatedCommand.type === 'delegation' && translatedCommand.delegateTo) {
      const targetAgent = agentManager.getAgent(translatedCommand.delegateTo);
      if (targetAgent) {
        // Send delegation message from current agent
        const delegationMessage = `אני מעביר את זה ל-${targetAgent.displayName}. ${
          targetAgent.displayName === 'Mike' ? 'הוא יעשה את המחקר.' :
          targetAgent.displayName === 'Rachel' ? 'היא תכין את המסמך.' :
          targetAgent.displayName === 'Donna' ? 'היא תתאם.' :
          targetAgent.displayName === 'Louis' ? 'הוא יבדוק את התקינות.' :
          'יטפלו בזה.'
        }`;

        contextManager.addMessage(session.id, agentId, 'agent', delegationMessage);
        socket.emit('chat:response', {
          agentId,
          message: delegationMessage,
          isComplete: true,
        });

        // Switch to target agent (client should handle this)
        socket.emit('chat:delegation', {
          fromAgent: agentId,
          toAgent: translatedCommand.delegateTo,
          message,
        });

        agentManager.setAgentStatus(agentId, 'available');
        io.emit('agent:status', { agentId, status: 'available' });
        return;
      }
    }

    // Handle clarification
    if (translatedCommand.type === 'clarification' && translatedCommand.clarificationQuestion) {
      contextManager.addMessage(
        session.id,
        agentId,
        'agent',
        translatedCommand.clarificationQuestion
      );
      socket.emit('chat:response', {
        agentId,
        message: translatedCommand.clarificationQuestion,
        isComplete: true,
      });
      agentManager.setAgentStatus(agentId, 'available');
      io.emit('agent:status', { agentId, status: 'available' });
      return;
    }

    // Build context for Claude
    const conversationHistory = contextManager.buildConversationContext(session.id);
    const fullContext = {
      conversationHistory,
      sessionId: session.id,
      intent: translatedCommand.type,
      tools: translatedCommand.tools,
    };

    try {
      // Send typing indicator
      socket.emit('chat:typing', { agentId, isTyping: true });

      // Get response from Claude
      const response = await claudeBridge.sendMessage(agent, message, fullContext);

      // Save agent response
      contextManager.addMessage(session.id, agentId, 'agent', response);

      // Send response
      socket.emit('chat:response', {
        agentId,
        message: response,
        isComplete: true,
      });
    } catch (error) {
      console.error('[Socket] Error getting response:', error);
      socket.emit('error', {
        message: 'שגיאה בקבלת תגובה',
        code: 'RESPONSE_ERROR',
      });
    } finally {
      socket.emit('chat:typing', { agentId, isTyping: false });
      agentManager.setAgentStatus(agentId, 'available');
      io.emit('agent:status', { agentId, status: 'available' });
    }
  });

  // Handle typing indicator
  socket.on('chat:typing', ({ agentId }) => {
    socket.broadcast.emit('user:typing', { agentId, userId });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
    userSessions.delete(socket.id);
  });
});

// Forward Claude Bridge events to Socket
claudeBridge.on('stream', ({ agentId, chunk, requestId }) => {
  io.emit('chat:stream', { agentId, chunk, requestId });
});

claudeBridge.on('agent:busy', ({ agentId }) => {
  agentManager.setAgentStatus(agentId, 'busy');
  io.emit('agent:status', { agentId, status: 'busy' });
});

claudeBridge.on('agent:available', ({ agentId }) => {
  agentManager.setAgentStatus(agentId, 'available');
  io.emit('agent:status', { agentId, status: 'available' });
});

// ==================== Start Server ====================

httpServer.listen(PORT, () => {
  console.log('');
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║                                                            ║');
  console.log('║     P E A R S O N   H A R D M A N   &   A S S O C I A T E S║');
  console.log('║                                                            ║');
  console.log('║              Suits Agent System - Backend                  ║');
  console.log('║                                                            ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log('');
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`WebSocket ready for connections`);
  console.log('');
  console.log('Available agents:');
  agentManager.getAllAgents().forEach(agent => {
    console.log(`  - ${agent.name} (${agent.role})`);
  });
  console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down...');
  contextManager.close();
  claudeBridge.abort();
  process.exit(0);
});
