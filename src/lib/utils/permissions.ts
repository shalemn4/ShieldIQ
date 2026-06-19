import type { Role, Plan } from '../types';

export interface PermissionSet {
  canEditCampaigns: boolean;
  canDeleteCampaigns: boolean;
  canManageUsers: boolean;
  canViewAuditLogs: boolean;
  canEditSettings: boolean;
  canManageTemplates: boolean;
}

export const ROLE_PERMISSIONS: Record<Role, PermissionSet> = {
  Owner: {
    canEditCampaigns: true,
    canDeleteCampaigns: true,
    canManageUsers: true,
    canViewAuditLogs: true,
    canEditSettings: true,
    canManageTemplates: true
  },
  Admin: {
    canEditCampaigns: true,
    canDeleteCampaigns: true,
    canManageUsers: true,
    canViewAuditLogs: true,
    canEditSettings: true,
    canManageTemplates: true
  },
  SecurityAnalyst: {
    canEditCampaigns: true,
    canDeleteCampaigns: false,
    canManageUsers: false,
    canViewAuditLogs: true,
    canEditSettings: false,
    canManageTemplates: true
  },
  Manager: {
    canEditCampaigns: false,
    canDeleteCampaigns: false,
    canManageUsers: false,
    canViewAuditLogs: true,
    canEditSettings: false,
    canManageTemplates: false
  },
  Viewer: {
    canEditCampaigns: false,
    canDeleteCampaigns: false,
    canManageUsers: false,
    canViewAuditLogs: false,
    canEditSettings: false,
    canManageTemplates: false
  }
};

export interface PlanFeatureSet {
  canUseInsights: boolean;
  canUseOpenSearch: boolean;
  canExportReports: boolean;
  canCreateUnlimitedCampaigns: boolean;
  maxCampaigns: number;
}

export const PLAN_FEATURES: Record<Plan, PlanFeatureSet> = {
  Starter: {
    canUseInsights: false,
    canUseOpenSearch: false,
    canExportReports: false,
    canCreateUnlimitedCampaigns: false,
    maxCampaigns: 2
  },
  Growth: {
    canUseInsights: true,
    canUseOpenSearch: true,
    canExportReports: false,
    canCreateUnlimitedCampaigns: false,
    maxCampaigns: 10
  },
  Enterprise: {
    canUseInsights: true,
    canUseOpenSearch: true,
    canExportReports: true,
    canCreateUnlimitedCampaigns: true,
    maxCampaigns: 999999
  }
};

/**
 * Checks if a specific role is allowed to perform an action
 */
export function hasPermission(role: Role, action: keyof PermissionSet): boolean {
  return ROLE_PERMISSIONS[role]?.[action] ?? false;
}

/**
 * Checks if a plan enables a specific SaaS feature
 */
export function hasFeature(plan: Plan, feature: keyof PlanFeatureSet): boolean | number {
  return PLAN_FEATURES[plan]?.[feature] ?? false;
}
