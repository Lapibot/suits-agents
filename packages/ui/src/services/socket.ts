import { io, Socket } from 'socket.io-client';

const SOCKET_URL = (typeof import.meta !== 'undefined' && (import.meta as unknown as { env: Record<string, string> }).env?.VITE_SOCKET_URL) || 'http://localhost:4000';

class SocketService {
  private socket: Socket | null = null;

  connect(): Socket {
    if (this.socket?.connected) {
      return this.socket;
    }

    this.socket = io(SOCKET_URL, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      query: {
        userId: this.getUserId(),
      },
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected to server');
    });

    this.socket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason);
    });

    this.socket.on('connect_error', (error) => {
      console.error('[Socket] Connection error:', error);
    });

    return this.socket;
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket(): Socket | null {
    return this.socket;
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Select an agent
  selectAgent(agentId: string): void {
    this.socket?.emit('agent:select', { agentId });
  }

  // Send a chat message
  sendMessage(agentId: string, message: string): void {
    this.socket?.emit('chat:message', { agentId, message });
  }

  // Send typing indicator
  sendTyping(agentId: string): void {
    this.socket?.emit('chat:typing', { agentId });
  }

  // Event listeners
  onResponse(callback: (data: { agentId: string; message: string; isComplete: boolean }) => void): void {
    this.socket?.on('chat:response', callback);
  }

  onStream(callback: (data: { agentId: string; chunk: string }) => void): void {
    this.socket?.on('chat:stream', callback);
  }

  onTyping(callback: (data: { agentId: string; isTyping: boolean }) => void): void {
    this.socket?.on('chat:typing', callback);
  }

  onAgentStatus(callback: (data: { agentId: string; status: string }) => void): void {
    this.socket?.on('agent:status', callback);
  }

  onSessionReady(callback: (data: { sessionId: string; agentId: string; messages: unknown[] }) => void): void {
    this.socket?.on('session:ready', callback);
  }

  onDelegation(callback: (data: { fromAgent: string; toAgent: string; message: string }) => void): void {
    this.socket?.on('chat:delegation', callback);
  }

  onError(callback: (data: { message: string; code: string }) => void): void {
    this.socket?.on('error', callback);
  }

  // Remove listeners
  off(event: string, callback?: (...args: unknown[]) => void): void {
    if (callback) {
      this.socket?.off(event, callback);
    } else {
      this.socket?.off(event);
    }
  }

  private getUserId(): string {
    let userId = localStorage.getItem('suits-user-id');
    if (!userId) {
      userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('suits-user-id', userId);
    }
    return userId;
  }
}

export const socketService = new SocketService();
export default socketService;
