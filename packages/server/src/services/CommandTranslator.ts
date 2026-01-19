import type { Agent } from '../types/index.js';
import type { AgentManager } from './AgentManager.js';

export interface TranslatedCommand {
  type: 'direct_response' | 'tool_use' | 'delegation' | 'clarification';
  prompt: string;
  tools?: string[];
  delegateTo?: string;
  clarificationQuestion?: string;
}

export interface IntentAnalysis {
  intent: string;
  entities: string[];
  requiresTools: boolean;
  suggestedTools: string[];
  shouldDelegate: boolean;
  delegateReason?: string;
}

export class CommandTranslator {
  constructor(private agentManager: AgentManager) {}

  /**
   * Analyze user intent and determine how to handle the request
   */
  analyzeIntent(userMessage: string, agent: Agent): IntentAnalysis {
    const messageLower = userMessage.toLowerCase();

    // Detect intent patterns
    const intents: Record<string, string[]> = {
      research: ['חפש', 'מצא', 'חקור', 'בדוק', 'search', 'find', 'research'],
      analyze: ['נתח', 'הסבר', 'למה', 'analyze', 'explain', 'why'],
      draft: ['כתוב', 'נסח', 'הכן', 'write', 'draft', 'prepare'],
      coordinate: ['תאם', 'קבע', 'ארגן', 'coordinate', 'schedule', 'organize'],
      review: ['בדוק', 'עבור על', 'סקור', 'review', 'check', 'audit'],
      strategy: ['אסטרטגיה', 'תכנן', 'איך', 'strategy', 'plan', 'how'],
    };

    let detectedIntent = 'general';
    for (const [intent, keywords] of Object.entries(intents)) {
      if (keywords.some(kw => messageLower.includes(kw))) {
        detectedIntent = intent;
        break;
      }
    }

    // Map intents to tools
    const intentToolMap: Record<string, string[]> = {
      research: ['search', 'read', 'analyze'],
      analyze: ['analyze', 'read', 'summarize'],
      draft: ['write', 'edit', 'format'],
      coordinate: ['calendar', 'communicate', 'delegate'],
      review: ['read', 'check', 'annotate'],
      strategy: ['analyze', 'plan', 'delegate'],
      general: [],
    };

    const suggestedTools = intentToolMap[detectedIntent] || [];
    const requiresTools = suggestedTools.length > 0;

    // Check if should delegate based on agent capabilities
    const shouldDelegate = this.shouldDelegateTask(detectedIntent, agent);

    return {
      intent: detectedIntent,
      entities: this.extractEntities(userMessage),
      requiresTools,
      suggestedTools,
      shouldDelegate,
      delegateReason: shouldDelegate
        ? this.getDelegationReason(detectedIntent, agent)
        : undefined,
    };
  }

  /**
   * Translate user request into a structured command
   */
  translate(userMessage: string, agent: Agent): TranslatedCommand {
    const analysis = this.analyzeIntent(userMessage, agent);

    // If should delegate, return delegation command
    if (analysis.shouldDelegate) {
      const targetAgent = this.findDelegationTarget(analysis.intent, agent);
      return {
        type: 'delegation',
        prompt: userMessage,
        delegateTo: targetAgent?.id,
      };
    }

    // If needs clarification
    if (this.needsClarification(userMessage)) {
      return {
        type: 'clarification',
        prompt: userMessage,
        clarificationQuestion: this.generateClarificationQuestion(userMessage, agent),
      };
    }

    // If requires tools
    if (analysis.requiresTools) {
      return {
        type: 'tool_use',
        prompt: this.buildToolPrompt(userMessage, analysis, agent),
        tools: analysis.suggestedTools,
      };
    }

    // Direct response
    return {
      type: 'direct_response',
      prompt: userMessage,
    };
  }

  /**
   * Build enhanced prompt for tool use
   */
  private buildToolPrompt(
    userMessage: string,
    analysis: IntentAnalysis,
    agent: Agent
  ): string {
    const toolInstructions = analysis.suggestedTools.map(tool => {
      switch (tool) {
        case 'search':
          return 'השתמש בכלי החיפוש למצוא מידע רלוונטי';
        case 'read':
          return 'קרא וסכם את המידע הרלוונטי';
        case 'analyze':
          return 'נתח את המידע והצג תובנות';
        case 'write':
          return 'כתוב את התוכן המבוקש';
        case 'delegate':
          return 'אם צריך, הפנה לחבר צוות מתאים';
        default:
          return '';
      }
    }).filter(Boolean).join('\n');

    return `
בקשת המשתמש: ${userMessage}

כיוון פעולה: ${analysis.intent}
${toolInstructions ? `\nפעולות מומלצות:\n${toolInstructions}` : ''}

ענה בהתאם לסגנון שלך כ-${agent.persona.name}.
`;
  }

  /**
   * Check if task should be delegated to another agent
   */
  private shouldDelegateTask(intent: string, agent: Agent): boolean {
    const agentStrengths: Record<string, string[]> = {
      'harvey-specter': ['strategy', 'general'],
      'mike-ross': ['research', 'analyze'],
      'donna-paulsen': ['coordinate'],
      'louis-litt': ['review', 'compliance'],
      'rachel-zane': ['draft', 'research'],
    };

    const strengths = agentStrengths[agent.id] || [];
    return !strengths.includes(intent) && agent.canDelegateTo.length > 0;
  }

  /**
   * Find the best agent to delegate to
   */
  private findDelegationTarget(intent: string, fromAgent: Agent): Agent | undefined {
    const intentToAgent: Record<string, string> = {
      research: 'mike-ross',
      analyze: 'mike-ross',
      draft: 'rachel-zane',
      coordinate: 'donna-paulsen',
      review: 'louis-litt',
      compliance: 'louis-litt',
      strategy: 'harvey-specter',
    };

    const targetId = intentToAgent[intent];
    if (targetId && fromAgent.canDelegateTo.includes(targetId)) {
      return this.agentManager.getAgent(targetId);
    }

    return undefined;
  }

  /**
   * Get reason for delegation in agent's voice
   */
  private getDelegationReason(intent: string, agent: Agent): string {
    const reasons: Record<string, Record<string, string>> = {
      'harvey-specter': {
        research: 'מייק, תעשה את המחקר הזה. אתה יודע למצוא את מה שאחרים מפספסים.',
        draft: 'רייצ\'ל, תכיני את המסמך. את יודעת לנסח את זה נכון.',
      },
      'mike-ross': {
        draft: 'רייצ\'ל, אני מעביר לך את זה. את תכתבי את זה יותר טוב ממני.',
      },
      'donna-paulsen': {
        research: 'מייק, אתה הכתובת לזה. תעשה את המחקר.',
        draft: 'רייצ\'ל, בואי ננסח את זה יחד.',
      },
    };

    return reasons[agent.id]?.[intent] || 'אני מעביר את זה למישהו שמתמחה בזה.';
  }

  /**
   * Check if message needs clarification
   * NOTE: Made less aggressive to allow messages to flow to Claude
   */
  private needsClarification(message: string): boolean {
    // Only trigger clarification for very short messages (less than 5 chars)
    // and only if they don't contain Hebrew characters
    if (message.length < 5 && !/[\u0590-\u05FF]/.test(message)) {
      return true;
    }

    // Don't trigger on common Hebrew patterns - let Claude handle context
    return false;
  }

  /**
   * Generate clarification question in agent's voice
   */
  private generateClarificationQuestion(message: string, agent: Agent): string {
    const questions: Record<string, string> = {
      'harvey-specter': 'בוא נהיה ספציפיים - מה בדיוק אתה צריך?',
      'mike-ross': 'אני צריך עוד פרטים כדי לעשות את זה נכון. מה בדיוק לחפש?',
      'donna-paulsen': 'תן לי יותר מידע ואני אדאג שזה יקרה.',
      'louis-litt': 'אני צריך פרטים מדויקים. מה בדיוק הנושא?',
      'rachel-zane': 'לפני שאני מתחילה, אני צריכה להבין בדיוק מה המטרה.',
    };

    return questions[agent.id] || 'אני צריך עוד פרטים. מה בדיוק אתה מחפש?';
  }

  /**
   * Extract entities from message
   */
  private extractEntities(message: string): string[] {
    // Simple entity extraction - can be enhanced with NER
    const entities: string[] = [];

    // Extract quoted text
    const quotes = message.match(/"([^"]+)"/g);
    if (quotes) {
      entities.push(...quotes.map(q => q.replace(/"/g, '')));
    }

    // Extract names (capitalized words in English)
    const names = message.match(/[A-Z][a-z]+(?:\s[A-Z][a-z]+)*/g);
    if (names) {
      entities.push(...names);
    }

    return entities;
  }
}
