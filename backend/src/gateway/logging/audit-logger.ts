import { DatabaseClient } from '../../database/client';
import { logger } from '../../utils/logger';

export interface AuditLogParams {
  userId?: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
}

export class AuditLogger {
  static async log(params: AuditLogParams): Promise<void> {
    try {
      await DatabaseClient.query(
        `INSERT INTO audit_logs (user_id, action, resource_type, resource_id, details, ip_address)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          params.userId,
          params.action,
          params.resourceType,
          params.resourceId,
          params.details ? JSON.stringify(params.details) : null,
          params.ipAddress,
        ]
      );
    } catch (error) {
      logger.error({ error, params }, 'Failed to write audit log');
    }
  }

  static async logAuth(userId: string, success: boolean, ipAddress?: string): Promise<void> {
    await this.log({
      userId,
      action: success ? 'AUTH_SUCCESS' : 'AUTH_FAILURE',
      resourceType: 'user',
      ipAddress,
    });
  }

  static async logAPICall(
    userId: string,
    endpoint: string,
    method: string,
    statusCode: number,
    ipAddress?: string
  ): Promise<void> {
    await this.log({
      userId,
      action: 'API_CALL',
      resourceType: 'api',
      details: { endpoint, method, statusCode },
      ipAddress,
    });
  }

  static async logModelUsage(
    userId: string,
    model: string,
    tokens: number,
    cost: number
  ): Promise<void> {
    await this.log({
      userId,
      action: 'MODEL_USAGE',
      resourceType: 'model',
      details: { model, tokens, cost },
    });
  }
}