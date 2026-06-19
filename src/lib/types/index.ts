export type Plan = 'Starter' | 'Growth' | 'Enterprise';
export type Role = 'Owner' | 'Admin' | 'SecurityAnalyst' | 'Manager' | 'Viewer';

export interface User {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  lastLoginAt: string;
}

export interface Organization {
  id: string;
  name: string;
  logo: string;
  plan: Plan;
  settings: {
    riskThresholdLow: number;
    riskThresholdMedium: number;
    riskThresholdHigh: number;
    trainingGracePeriodDays: number;
  };
}

export type CampaignStatus = 'Draft' | 'Scheduled' | 'Running' | 'Completed' | 'Archived';

export interface Campaign {
  id: string;
  organizationId: string;
  name: string;
  status: CampaignStatus;
  launchDate: string;
  startedAt?: string;
  completedAt?: string;
  createdBy: string;
  recipientsCount: number;
  clickRate: number;
  reportRate: number;
  riskImpact: number;
  templateId: string;
}

export interface Employee {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  department: string;
  campaignsParticipated: number;
  clicks: number;
  reports: number;
  credentialSubmissions: number;
  trainingCompleted: number;
  riskScore: number;
  riskLevel: 'Low' | 'Medium' | 'High' | 'Critical';
}

export type AuditAction =
  | 'Campaign Created'
  | 'Campaign Updated'
  | 'User Invited'
  | 'Role Changed'
  | 'Template Published'
  | 'Training Completed'
  | 'Critical Click'
  | 'Config Updated';

export interface AuditLog {
  id: string;
  organizationId: string;
  action: AuditAction;
  performedBy: string;
  details: string;
  ipAddress: string;
  timestamp: string;
}

export type EmailBlockType = 'header' | 'text' | 'image' | 'button' | 'divider' | 'footer';

export interface EmailBlock {
  id: string;
  type: EmailBlockType;
  content: string;
  style?: Record<string, string>;
}

export interface EmailTemplate {
  id: string;
  organizationId: string;
  name: string;
  subject: string;
  senderName: string;
  senderEmail: string;
  blocks: EmailBlock[];
  isPublished: boolean;
  createdAt: string;
}

export interface NotificationAlert {
  id: string;
  organizationId: string;
  type:
    | 'campaign_completed'
    | 'high_risk_employee'
    | 'training_overdue'
    | 'new_user_invited'
    | 'critical_phish_click';
  title: string;
  message: string;
  read: boolean;
  timestamp: string;
  campaignId?: string;
  employeeId?: string;
}

export interface AnalyticsSnapshot {
  organizationId: string;
  date: string;
  clickRate: number;
  reportRate: number;
  riskScore: number;
  highRiskEmployees: number;
  trainingCompletionRate: number;
}

export interface Course {
  id: string;
  title: string;
  category: string;
  description: string;
  durationMinutes: number;
  enrollmentCount: number;
  completionCount: number;
  riskReductionPoints: number;
}

export interface EmployeeCourseProgress {
  employeeId: string;
  courseId: string;
  status: 'not_started' | 'in_progress' | 'completed';
  startedAt?: string;
  completedAt?: string;
  score?: number;
}

export interface RecipientEvent {
  id: string;
  campaignId: string;
  employeeId: string;
  eventType: 'open' | 'click' | 'credential_submit' | 'report';
  ipAddress: string;
  userAgent: string;
  timestamp: string;
}
