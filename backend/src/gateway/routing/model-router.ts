import { MODEL_CONFIG, ROLE_MODEL_ROUTING, TOKEN_LIMITS, ModelSize, Role } from '../../config';

export class ModelRouter {
  private static readonly FALLBACK_SEQUENCE: ModelSize[] = ['small', 'medium', 'large'];

  static getModelForQuery(
    role: Role,
    queryType: 'fast' | 'standard' | 'complex'
  ): { model: string; maxTokens: number } {
    const roleRouting = ROLE_MODEL_ROUTING[role] || ROLE_MODEL_ROUTING.support_engineer;

    let size: ModelSize;
    switch (queryType) {
      case 'fast':
        size = roleRouting.fast;
        break;
      case 'complex':
        size = roleRouting.complex;
        break;
      default:
        size = roleRouting.default;
    }

    const config = MODEL_CONFIG[size];
    return {
      model: config.name,
      maxTokens: config.maxTokens,
    };
  }

  static getFallbackModel(currentSize: ModelSize): { model: string; maxTokens: number } | null {
    const currentIndex = this.FALLBACK_SEQUENCE.indexOf(currentSize);
    if (currentIndex >= this.FALLBACK_SEQUENCE.length - 1) {
      return null;
    }

    const nextSize = this.FALLBACK_SEQUENCE[currentIndex + 1];
    const config = MODEL_CONFIG[nextSize];
    return {
      model: config.name,
      maxTokens: config.maxTokens,
    };
  }

  static getTokenLimit(role: Role): number {
    return TOKEN_LIMITS[role] || TOKEN_LIMITS.support_engineer;
  }

  static canProceed(role: Role, promptTokens: number, completionTokens: number): boolean {
    const limit = this.getTokenLimit(role);
    const total = promptTokens + completionTokens;
    return total <= limit;
  }
}