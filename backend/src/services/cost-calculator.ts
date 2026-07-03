// Pricing as of July 2024 (per 1M tokens)
const MODEL_PRICING = {
  'llama-3.1-8b-instant': { input: 0.00005, output: 0.00008 },
  'llama-3.3-70b-versatile': { input: 0.00059, output: 0.00079 },
};

export class CostCalculator {
  static calculateCost(
    model: string,
    promptTokens: number,
    completionTokens: number
  ): number {
    const pricing = MODEL_PRICING[model as keyof typeof MODEL_PRICING];
    if (!pricing) {
      return 0;
    }

    const inputCost = (promptTokens / 1_000_000) * pricing.input;
    const outputCost = (completionTokens / 1_000_000) * pricing.output;

    return inputCost + outputCost;
  }

  static calculateSessionCost(
    calls: Array<{ model: string; promptTokens: number; completionTokens: number }>
  ): number {
    return calls.reduce((total, call) => {
      return total + this.calculateCost(call.model, call.promptTokens, call.completionTokens);
    }, 0);
  }
}