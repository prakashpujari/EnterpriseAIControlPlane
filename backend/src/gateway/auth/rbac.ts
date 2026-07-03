import { Role, TOKEN_LIMITS } from '../../config/models';

export interface Permission {
  resource: string;
  actions: string[];
}

export const PERMISSIONS: Record<Role, Permission[]> = {
  support_engineer: [
    { resource: 'chat', actions: ['read', 'write'] },
    { resource: 'sessions', actions: ['read', 'write', 'delete'] },
    { resource: 'documents', actions: ['read'] },
    { resource: 'metrics', actions: ['read'] },
  ],
  mortgage_analyst: [
    { resource: 'chat', actions: ['read', 'write'] },
    { resource: 'sessions', actions: ['read', 'write', 'delete'] },
    { resource: 'documents', actions: ['read'] },
    { resource: 'metrics', actions: ['read'] },
    { resource: 'policy', actions: ['read'] },
  ],
  compliance_officer: [
    { resource: 'chat', actions: ['read', 'write'] },
    { resource: 'sessions', actions: ['read', 'write', 'delete'] },
    { resource: 'documents', actions: ['read'] },
    { resource: 'metrics', actions: ['read', 'write'] },
    { resource: 'policy', actions: ['read'] },
    { resource: 'audit', actions: ['read'] },
  ],
  product_owner: [
    { resource: 'chat', actions: ['read', 'write'] },
    { resource: 'sessions', actions: ['read', 'write', 'delete'] },
    { resource: 'documents', actions: ['read'] },
    { resource: 'metrics', actions: ['read'] },
  ],
};

export class RBACService {
  static hasPermission(role: Role, resource: string, action: string): boolean {
    const permissions = PERMISSIONS[role] || [];
    const resourcePermission = permissions.find(p => p.resource === resource);
    return resourcePermission?.actions.includes(action) ?? false;
  }

  static canAccessDocument(role: Role, documentRoles: string[]): boolean {
    if (documentRoles.includes('all')) return true;
    return documentRoles.includes(role);
  }

  static getTokenLimit(role: Role): number {
    return TOKEN_LIMITS[role] || TOKEN_LIMITS.support_engineer;
  }

  static validateRole(role: string): role is Role {
    return Object.keys(PERMISSIONS).includes(role);
  }
}