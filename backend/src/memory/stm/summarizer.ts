import { ChatMessage } from '../../utils/types';

interface Summary {
  keyFacts: string[];
  decisions: string[];
  constraints: string[];
  summary: string;
}

export class STMSummarizer {
  private static readonly MAX_TURNS_FOR_SUMMARY = 10;

  static shouldSummarize(messages: ChatMessage[]): boolean {
    return messages.length > this.MAX_TURNS_FOR_SUMMARY;
  }

  static compressMessages(messages: ChatMessage[]): {
    recent: ChatMessage[];
    older: ChatMessage[];
  } {
    const splitIndex = messages.length - this.MAX_TURNS_FOR_SUMMARY;
    return {
      recent: messages.slice(splitIndex),
      older: messages.slice(0, splitIndex),
    };
  }

  static async summarize(olderMessages: ChatMessage[]): Promise<Summary> {
    // This will be enhanced with LLM-based summarization
    // For now, extract basic patterns
    const summary: Summary = {
      keyFacts: [],
      decisions: [],
      constraints: [],
      summary: `Conversation has ${olderMessages.length} earlier messages.`,
    };

    // Extract potential facts and decisions from older messages
    for (const msg of olderMessages) {
      if (msg.role === 'user') {
        // Look for fact patterns
        const factMatch = msg.content.match(/(?:user|customer) (?:needs|requires|wants) (.+)/i);
        if (factMatch) {
          summary.keyFacts.push(factMatch[1]);
        }

        // Look for decision patterns
        const decisionMatch = msg.content.match(/(?:decided|decided to|will) (.+)/i);
        if (decisionMatch) {
          summary.decisions.push(decisionMatch[1]);
        }
      }
    }

    return summary;
  }
}