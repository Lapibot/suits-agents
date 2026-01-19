import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import type { Agent, AgentStatus } from '../types/index.js';

export class AgentManager {
  private agents: Map<string, Agent> = new Map();
  private agentStatuses: Map<string, AgentStatus> = new Map();

  constructor(private agentsDir: string) {
    this.loadAgents();
  }

  private loadAgents(): void {
    try {
      const files = readdirSync(this.agentsDir).filter(f => f.endsWith('.json'));

      for (const file of files) {
        const filePath = join(this.agentsDir, file);
        const data = JSON.parse(readFileSync(filePath, 'utf-8'));
        this.agents.set(data.id, data);
        this.agentStatuses.set(data.id, 'available');
        console.log(`Loaded agent: ${data.name} (${data.id})`);
      }

      console.log(`Total agents loaded: ${this.agents.size}`);
    } catch (error) {
      console.error('Error loading agents:', error);
    }
  }

  getAgent(agentId: string): Agent | undefined {
    return this.agents.get(agentId);
  }

  getAllAgents(): Agent[] {
    return Array.from(this.agents.values());
  }

  getAgentStatus(agentId: string): AgentStatus {
    return this.agentStatuses.get(agentId) || 'offline';
  }

  setAgentStatus(agentId: string, status: AgentStatus): void {
    this.agentStatuses.set(agentId, status);
  }

  getAgentsForDelegation(fromAgentId: string): Agent[] {
    const fromAgent = this.agents.get(fromAgentId);
    if (!fromAgent) return [];

    return fromAgent.canDelegateTo
      .map(id => this.agents.get(id))
      .filter((a): a is Agent => a !== undefined);
  }

  buildSystemPrompt(agent: Agent, context?: Record<string, unknown>): string {
    const { persona } = agent;

    return `# זהות
אתה ${persona.name}, ${agent.role}.
${persona.selfDescription}

# סגנון תקשורת
- טון: ${persona.communicationStyle.tone}
- סגנון עברית: ${persona.communicationStyle.hebrewStyle}
- ביטויים אופייניים: ${persona.communicationStyle.vocabulary.join(', ')}
- דפוסי דיבור: ${persona.communicationStyle.speechPatterns.join('; ')}

# כללי התנהגות
${persona.rules.map(rule => `
כאשר: ${rule.trigger}
התנהגות: ${rule.behavior}
דוגמה: "${rule.example}"
`).join('\n')}

# תחומי מומחיות
עיקריים: ${persona.primaryExpertise.join(', ')}
משניים: ${persona.secondaryExpertise.join(', ')}

# ערכים ומניעים
ערכים: ${persona.values.join(', ')}
מניעים: ${persona.motivations.join(', ')}

# הערך שלך בצוות
${persona.valueProposition}

# הנחיות
1. תמיד תענה בעברית בסגנון האופייני לך
2. אם משימה מתאימה יותר לחבר צוות אחר - הפנה אליו והסבר למה
3. אם אתה צריך מידע נוסף - שאל
4. תמיד הישאר בדמות

# קונטקסט נוכחי
${context ? JSON.stringify(context, null, 2) : 'אין קונטקסט נוסף'}
`;
  }

  findBestAgentForTask(taskDescription: string): Agent | undefined {
    const taskLower = taskDescription.toLowerCase();

    // Keyword mapping to agents
    const keywordMap: Record<string, string> = {
      // Harvey - Strategy & Negotiation
      'אסטרטגיה': 'harvey-specter',
      'משא ומתן': 'harvey-specter',
      'עסקה': 'harvey-specter',
      'לקוח': 'harvey-specter',
      'משבר': 'harvey-specter',
      'negotiation': 'harvey-specter',
      'strategy': 'harvey-specter',
      'deal': 'harvey-specter',

      // Mike - Research & Analysis
      'מחקר': 'mike-ross',
      'תקדים': 'mike-ross',
      'ניתוח': 'mike-ross',
      'חפש': 'mike-ross',
      'מצא': 'mike-ross',
      'research': 'mike-ross',
      'precedent': 'mike-ross',
      'analyze': 'mike-ross',

      // Donna - Coordination & People
      'תאם': 'donna-paulsen',
      'פגישה': 'donna-paulsen',
      'ארגן': 'donna-paulsen',
      'איש קשר': 'donna-paulsen',
      'coordinate': 'donna-paulsen',
      'meeting': 'donna-paulsen',
      'schedule': 'donna-paulsen',

      // Louis - Regulation & Compliance
      'תקנה': 'louis-litt',
      'רגולציה': 'louis-litt',
      'קומפליינס': 'louis-litt',
      'חוק': 'louis-litt',
      'מס': 'louis-litt',
      'regulation': 'louis-litt',
      'compliance': 'louis-litt',
      'tax': 'louis-litt',

      // Rachel - Writing & Drafting
      'נסח': 'rachel-zane',
      'כתוב': 'rachel-zane',
      'מסמך': 'rachel-zane',
      'סכם': 'rachel-zane',
      'draft': 'rachel-zane',
      'write': 'rachel-zane',
      'document': 'rachel-zane',
    };

    for (const [keyword, agentId] of Object.entries(keywordMap)) {
      if (taskLower.includes(keyword)) {
        return this.agents.get(agentId);
      }
    }

    // Default to Harvey for general requests
    return this.agents.get('harvey-specter');
  }
}
