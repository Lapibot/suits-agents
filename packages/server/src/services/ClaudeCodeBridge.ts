import { spawn, ChildProcess } from 'child_process';
import { EventEmitter } from 'events';
import type { Agent } from '../types/index.js';
import type { AgentManager } from './AgentManager.js';

interface ClaudeRequest {
  id: string;
  agentId: string;
  prompt: string;
  systemPrompt: string;
  resolve: (response: string) => void;
  reject: (error: Error) => void;
}

export class ClaudeCodeBridge extends EventEmitter {
  private requestQueue: ClaudeRequest[] = [];
  private isProcessing = false;
  private currentProcess: ChildProcess | null = null;
  private claudePath: string;

  constructor(private agentManager: AgentManager) {
    super();
    // Use full path to claude CLI
    this.claudePath = process.env.CLAUDE_PATH || '/Users/lapidot/.local/bin/claude';
  }

  async sendMessage(
    agent: Agent,
    userMessage: string,
    context?: Record<string, unknown>
  ): Promise<string> {
    const systemPrompt = this.agentManager.buildSystemPrompt(agent, context);

    return new Promise((resolve, reject) => {
      const request: ClaudeRequest = {
        id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        agentId: agent.id,
        prompt: userMessage,
        systemPrompt,
        resolve,
        reject,
      };

      this.requestQueue.push(request);
      this.processQueue();
    });
  }

  private async processQueue(): Promise<void> {
    if (this.isProcessing || this.requestQueue.length === 0) {
      return;
    }

    this.isProcessing = true;
    const request = this.requestQueue.shift()!;

    try {
      this.emit('agent:busy', { agentId: request.agentId });
      const response = await this.executeClaudeCommand(request);
      request.resolve(response);
    } catch (error) {
      request.reject(error as Error);
    } finally {
      this.emit('agent:available', { agentId: request.agentId });
      this.isProcessing = false;
      this.processQueue();
    }
  }

  private async executeClaudeCommand(request: ClaudeRequest): Promise<string> {
    return new Promise((resolve) => {
      // Build the full prompt with system context
      const fullPrompt = `${request.systemPrompt}\n\n---\n\nהודעת המשתמש:\n${request.prompt}`;

      // Claude CLI arguments for non-interactive mode with tool access
      const args = [
        '-p',                              // Print mode (non-interactive)
        '--output-format', 'text',         // Text output
        '--permission-mode', 'bypassPermissions', // Allow tool use without prompts
        '--allowedTools', 'Bash', 'Read', 'Write', 'Edit', 'Glob', 'Grep', // Allow computer control
        '--append-system-prompt', request.systemPrompt, // Add persona as system prompt
        request.prompt                      // The user's actual message
      ];

      console.log(`[ClaudeCodeBridge] Executing for agent: ${request.agentId}`);
      console.log(`[ClaudeCodeBridge] Command: ${this.claudePath} -p ...`);

      this.currentProcess = spawn(this.claudePath, args, {
        stdio: ['pipe', 'pipe', 'pipe'],
        env: {
          ...process.env,
          PATH: `/Users/lapidot/.local/bin:${process.env.PATH}`,
        },
        cwd: process.env.HOME, // Work from home directory
      });

      let stdout = '';
      let stderr = '';

      this.currentProcess.stdout?.on('data', (data: Buffer) => {
        const chunk = data.toString();
        stdout += chunk;
        console.log(`[ClaudeCodeBridge] Chunk: ${chunk.substring(0, 100)}...`);
        this.emit('stream', {
          agentId: request.agentId,
          chunk,
          requestId: request.id,
        });
      });

      this.currentProcess.stderr?.on('data', (data: Buffer) => {
        stderr += data.toString();
        console.log(`[ClaudeCodeBridge] Stderr: ${data.toString()}`);
      });

      this.currentProcess.on('close', (code: number) => {
        this.currentProcess = null;
        console.log(`[ClaudeCodeBridge] Process closed with code: ${code}`);

        if (code === 0 && stdout.trim()) {
          const cleanResponse = this.cleanResponse(stdout);
          resolve(cleanResponse);
        } else {
          console.error(`[ClaudeCodeBridge] Error - code: ${code}, stderr: ${stderr}`);
          // Return fallback but also include any partial output
          const fallback = stdout.trim() || this.getFallbackResponse(request.agentId);
          resolve(this.cleanResponse(fallback));
        }
      });

      this.currentProcess.on('error', (error: Error) => {
        this.currentProcess = null;
        console.error(`[ClaudeCodeBridge] Process error:`, error);
        resolve(this.getFallbackResponse(request.agentId));
      });

      // Timeout after 120 seconds (more time for tool use)
      setTimeout(() => {
        if (this.currentProcess) {
          console.log(`[ClaudeCodeBridge] Timeout - killing process`);
          this.currentProcess.kill();
          const partialResponse = stdout.trim() || this.getFallbackResponse(request.agentId);
          resolve(this.cleanResponse(partialResponse));
        }
      }, 120000);
    });
  }

  private cleanResponse(response: string): string {
    // Remove any ANSI escape codes
    let clean = response.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '');

    // Remove spinner characters
    clean = clean.replace(/[⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏]/g, '');

    // Remove any system prefixes
    clean = clean.replace(/^(Claude|Assistant|AI):\s*/gim, '');

    // Trim whitespace
    clean = clean.trim();

    return clean || 'התגובה התקבלה.';
  }

  private getFallbackResponse(agentId: string): string {
    const fallbacks: Record<string, string> = {
      'harvey-specter': 'תשמע, אני מטפל בזה עכשיו. תן לי רגע לסגור את העניין.',
      'mike-ross': 'מעניין! אני בודק את זה לעומק. יש פה כמה דברים שצריך לחפור בהם.',
      'donna-paulsen': 'כבר מטפלת בזה. תסמוך עליי.',
      'louis-litt': 'אני בודק את הפרטים. חייבים לוודא שהכל תקין מבחינה פרוצדורלית.',
      'rachel-zane': 'אני עובדת על זה. אתן לך תשובה מסודרת בקרוב.',
    };

    return fallbacks[agentId] || 'מעבד את הבקשה...';
  }

  abort(): void {
    if (this.currentProcess) {
      this.currentProcess.kill();
      this.currentProcess = null;
    }
  }
}
