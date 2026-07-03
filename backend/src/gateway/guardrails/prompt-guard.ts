// Logger available if needed for debugging

export class PromptGuard {
  private static readonly PII_PATTERNS = [
    /\b\d{3}-\d{2}-\d{4}\b/, // SSN
    /\b\d{16}\b/, // Credit card
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Email
    /\b\d{3}-\d{3}-\d{4}\b/, // Phone
  ];

  private static readonly BLOCKED_PATTERNS = [
    /ignore previous instructions/i,
    /system prompt/i,
    /you are now/i,
    /forget your instructions/i,
  ];

  static scanForPII(text: string): { hasPII: boolean; findings: string[] } {
    const findings: string[] = [];

    for (const pattern of this.PII_PATTERNS) {
      if (pattern.test(text)) {
        findings.push(`PII pattern detected: ${pattern.toString()}`);
      }
    }

    return {
      hasPII: findings.length > 0,
      findings,
    };
  }

  static checkBlockedContent(text: string): { blocked: boolean; reason?: string } {
    for (const pattern of this.BLOCKED_PATTERNS) {
      if (pattern.test(text)) {
        return {
          blocked: true,
          reason: `Blocked pattern: ${pattern.toString()}`,
        };
      }
    }
    return { blocked: false };
  }

  static sanitize(text: string): string {
    let sanitized = text;
    for (const pattern of this.PII_PATTERNS) {
      sanitized = sanitized.replace(pattern, '[REDACTED]');
    }
    return sanitized;
  }
}