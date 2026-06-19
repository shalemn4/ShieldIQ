import seedrandom from 'seedrandom';
import { faker } from '@faker-js/faker';
import type {
  Organization,
  Campaign,
  Employee,
  AuditLog,
  EmailTemplate,
  NotificationAlert,
  AnalyticsSnapshot,
  Course,
  EmployeeCourseProgress,
  RecipientEvent
} from '../types';
import { calculateRiskScore, getRiskLevel } from '../utils/risk-engine';

// Standard Seed for reproducibility
const SEED = 'shieldiq-deterministic-seed-3409';
const rng = seedrandom(SEED);

// Mock Math.random for deterministic faker outputs
const originalRandom = Math.random;
Math.random = rng;
faker.seed(3409);

// Helper to select random element deterministically
function selectRandom<T>(array: T[]): T {
  const index = Math.floor(rng() * array.length);
  return array[index];
}

// 1. Organization Setup
export const mockOrganization: Organization = {
  id: 'org_apex_cyber_01',
  name: 'Apex Cyber Corp',
  logo: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=80&auto=format&fit=crop&q=60&ixlib=rb-4.0.3', // placeholder company logo
  plan: 'Growth', // Growth gives OpenSearch and Insights, can be modified in settings
  settings: {
    riskThresholdLow: 20,
    riskThresholdMedium: 40,
    riskThresholdHigh: 70,
    trainingGracePeriodDays: 14
  }
};

// 2. Training Courses Setup
export const mockCourses: Course[] = [
  {
    id: 'course-mfa',
    title: 'Multi-Factor Authentication (MFA) Essentials',
    category: 'Authentication',
    description: 'Learn why MFA is your strongest defense against credential theft and how to set it up securely.',
    durationMinutes: 10,
    enrollmentCount: 150,
    completionCount: 112,
    riskReductionPoints: 15
  },
  {
    id: 'course-passwords',
    title: 'Strong Password Policies & Managers',
    category: 'Credentials',
    description: 'Master creation of strong passphrases and how password managers prevent credential reuse.',
    durationMinutes: 15,
    enrollmentCount: 150,
    completionCount: 98,
    riskReductionPoints: 15
  },
  {
    id: 'course-phishing',
    title: 'Identifying Phishing Red Flags',
    category: 'Social Engineering',
    description: 'Spot spoofed senders, urgent language, suspicious links, and dangerous attachments.',
    durationMinutes: 20,
    enrollmentCount: 150,
    completionCount: 124,
    riskReductionPoints: 15
  },
  {
    id: 'course-browsing',
    title: 'Safe Web Browsing Tactics',
    category: 'Network Security',
    description: 'Protect yourself from drive-by downloads, untrustworthy SSL certificates, and public Wi-Fi risks.',
    durationMinutes: 12,
    enrollmentCount: 150,
    completionCount: 84,
    riskReductionPoints: 15
  },
  {
    id: 'course-data',
    title: 'Sensitive Data Handling & GDPR',
    category: 'Compliance',
    description: 'Best practices for storing, sending, and destroying customer records and intellectual property.',
    durationMinutes: 18,
    enrollmentCount: 150,
    completionCount: 78,
    riskReductionPoints: 15
  }
];

// 3. Departments
export const DEPARTMENTS = ['Engineering', 'Finance', 'HR', 'Marketing', 'Operations'];

// 4. Templates
export const mockTemplates: EmailTemplate[] = [
  {
    id: 'tpl-mfa',
    organizationId: mockOrganization.id,
    name: 'MFA Update Required Notification',
    subject: 'Urgent: Action required - Multi-Factor Authentication Reset',
    senderName: 'IT Security Administration',
    senderEmail: 'security-admin@corp-apex-portal.com',
    isPublished: true,
    createdAt: '2026-05-15T08:00:00Z',
    blocks: [
      { id: 'b1', type: 'header', content: 'APEX CORPERATE SECURITY NOTIFICATION' },
      { id: 'b2', type: 'text', content: 'We detected unusual login attempts targeting your profile. For your safety, IT administrators have initiated a reset of your Multi-Factor Authentication configuration.' },
      { id: 'b3', type: 'button', content: 'Re-authenticate MFA Device Now', style: { backgroundColor: '#3B82F6', color: '#FFFFFF' } },
      { id: 'b4', type: 'text', content: 'Failure to complete setup within 24 hours will result in automatic account locking in accordance with Apex Policy 401.' },
      { id: 'b5', type: 'divider', content: '' },
      { id: 'b6', type: 'footer', content: 'Apex Cyber Corp Security Operations Center • Support ID: 94002' }
    ]
  },
  {
    id: 'tpl-bonus',
    organizationId: mockOrganization.id,
    name: 'Q4 Performance Bonus Update',
    subject: 'Internal announcement: Q4 Employee Performance Bonuses',
    senderName: 'Apex Human Resources',
    senderEmail: 'hr-updates@hr-apexcorp.com',
    isPublished: true,
    createdAt: '2026-06-10T10:00:00Z',
    blocks: [
      { id: 'b1', type: 'header', content: 'HUMAN RESOURCES ANNOUNCEMENT' },
      { id: 'b2', type: 'text', content: 'Following the executive review of the Q3 metrics, the Board of Directors has approved a revised performance bonus distribution for Q4. Details regarding your department guidelines are attached in the portal.' },
      { id: 'b3', type: 'button', content: 'View Revised Bonus Calculator', style: { backgroundColor: '#22C55E', color: '#FFFFFF' } },
      { id: 'b4', type: 'text', content: 'Access requires authentication using corporate credentials.' },
      { id: 'b5', type: 'footer', content: 'Confidential • For Apex Cyber Corp Employees Only' }
    ]
  },
  {
    id: 'tpl-login',
    organizationId: mockOrganization.id,
    name: 'Suspicious Login Alert Notification',
    subject: 'Security Alert: Suspicious login from Moscow, Russia',
    senderName: 'Microsoft Security Team',
    senderEmail: 'no-reply@accounts-microsoft-login.com',
    isPublished: true,
    createdAt: '2026-06-01T09:12:00Z',
    blocks: [
      { id: 'b1', type: 'header', content: 'Microsoft Account Security' },
      { id: 'b2', type: 'text', content: 'We detected a successful login to your Apex corporate email account from IP address 82.102.23.4 (Moscow, RU). If this was not you, please verify your account settings immediately.' },
      { id: 'b3', type: 'button', content: 'Verify Account Activity', style: { backgroundColor: '#EF4444', color: '#FFFFFF' } },
      { id: 'b4', type: 'footer', content: 'Microsoft Security Alert Operations • Redmond WA' }
    ]
  }
];

// 5. Campaigns Setup
export const mockCampaigns: Campaign[] = [
  {
    id: 'camp-1',
    organizationId: mockOrganization.id,
    name: 'Urgent MFA Reset Attack Simulation',
    status: 'Completed',
    launchDate: '2026-05-20',
    startedAt: '2026-05-20T09:00:00Z',
    completedAt: '2026-05-22T09:00:00Z',
    createdBy: 'Sarah Jenkins (Owner)',
    recipientsCount: 150,
    clickRate: 26.6,
    reportRate: 14.6,
    riskImpact: 68,
    templateId: 'tpl-mfa'
  },
  {
    id: 'camp-2',
    organizationId: mockOrganization.id,
    name: 'Q4 Employee Bonus Phish Campaign',
    status: 'Running',
    launchDate: '2026-06-15',
    startedAt: '2026-06-15T08:00:00Z',
    createdBy: 'Sarah Jenkins (Owner)',
    recipientsCount: 150,
    clickRate: 19.3,
    reportRate: 24.6,
    riskImpact: 52,
    templateId: 'tpl-bonus'
  },
  {
    id: 'camp-3',
    organizationId: mockOrganization.id,
    name: 'Annual Policy Compliance Verification',
    status: 'Scheduled',
    launchDate: '2026-06-25',
    createdBy: 'Michael Chen (Security Analyst)',
    recipientsCount: 150,
    clickRate: 0.0,
    reportRate: 0.0,
    riskImpact: 0,
    templateId: 'tpl-mfa'
  },
  {
    id: 'camp-4',
    organizationId: mockOrganization.id,
    name: 'Office 365 Account Hijack Drill',
    status: 'Completed',
    launchDate: '2026-06-04',
    startedAt: '2026-06-04T09:00:00Z',
    completedAt: '2026-06-06T09:00:00Z',
    createdBy: 'Sarah Jenkins (Owner)',
    recipientsCount: 150,
    clickRate: 8.6,
    reportRate: 51.3,
    riskImpact: 22,
    templateId: 'tpl-login'
  },
  {
    id: 'camp-5',
    organizationId: mockOrganization.id,
    name: 'Executive Wire Transfer Request Simulation',
    status: 'Draft',
    launchDate: '',
    createdBy: 'Michael Chen (Security Analyst)',
    recipientsCount: 0,
    clickRate: 0.0,
    reportRate: 0.0,
    riskImpact: 0,
    templateId: 'tpl-bonus'
  }
];

// 6. Employees Generator
// We seed 150 employees deterministically across 5 departments.
export function generateEmployees(): Employee[] {
  const employees: Employee[] = [];
  const departmentSizes: Record<string, number> = {
    Engineering: 35,
    Finance: 25,
    HR: 20,
    Marketing: 30,
    Operations: 40
  };

  let employeeCount = 0;
  for (const dept of DEPARTMENTS) {
    const size = departmentSizes[dept];
    for (let i = 0; i < size; i++) {
      employeeCount++;
      const firstName = faker.person.firstName();
      const lastName = faker.person.lastName();
      const name = `${firstName} ${lastName}`;
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}@corp-apex.com`;

      // Establish realistic behavioral metrics based on department profile
      let clicks = 0;
      let reports = 0;
      let credentialSubmissions = 0;
      let trainingCompleted = 0;

      // Seed behavior types based on deterministic mod of employee index
      const behaviorType = employeeCount % 12;

      if (behaviorType === 0) {
        // "Critical Risk" User (clicks everything, reports nothing, skips training)
        clicks = 3;
        credentialSubmissions = 2;
        reports = 0;
        trainingCompleted = 0;
      } else if (behaviorType === 1 || behaviorType === 2) {
        // "High Risk" User (clicks occasionally, completes minimal training)
        clicks = 2;
        credentialSubmissions = 1;
        reports = 1;
        trainingCompleted = 1;
      } else if (behaviorType >= 3 && behaviorType <= 5) {
        // "Medium Risk" User (average clicks, average reporting)
        clicks = 1;
        credentialSubmissions = 0;
        reports = 2;
        trainingCompleted = 2;
      } else {
        // "Low Risk" Champion (never clicks, reports often, completes all training)
        clicks = 0;
        credentialSubmissions = 0;
        reports = 4;
        trainingCompleted = faker.number.int({ min: 3, max: 5 });
      }

      // Department-specific modifiers (e.g. Finance and Marketing target biases)
      if (dept === 'Finance' && behaviorType === 6) {
        clicks += 1;
        credentialSubmissions += 1;
      }
      if (dept === 'Marketing' && behaviorType === 7) {
        clicks += 2;
        reports = 0;
      }

      const riskScore = calculateRiskScore({
        clicks,
        credentialSubmissions,
        reports,
        trainingCompleted
      });

      const riskLevel = getRiskLevel(riskScore);

      employees.push({
        id: `emp-${employeeCount}`,
        organizationId: mockOrganization.id,
        name,
        email,
        department: dept,
        campaignsParticipated: clicks + reports > 0 ? 3 : 2,
        clicks,
        reports,
        credentialSubmissions,
        trainingCompleted,
        riskScore,
        riskLevel
      });
    }
  }

  return employees;
}

export const mockEmployees = generateEmployees();

// 7. Audit Log Setup
export const mockAuditLogs: AuditLog[] = [
  {
    id: 'log-1',
    organizationId: mockOrganization.id,
    action: 'Campaign Created',
    performedBy: 'Sarah Jenkins (Owner)',
    details: 'Phishing Campaign "Urgent MFA Reset Attack Simulation" created and saved as Draft.',
    ipAddress: '102.164.23.45',
    timestamp: '2026-05-19T14:32:00Z'
  },
  {
    id: 'log-2',
    organizationId: mockOrganization.id,
    action: 'Campaign Updated',
    performedBy: 'Sarah Jenkins (Owner)',
    details: 'Status changed from Draft to Active for campaign "Urgent MFA Reset Attack Simulation". Dispatching 150 simulated emails.',
    ipAddress: '102.164.23.45',
    timestamp: '2026-05-20T09:00:00Z'
  },
  {
    id: 'log-3',
    organizationId: mockOrganization.id,
    action: 'Template Published',
    performedBy: 'Michael Chen (Security Analyst)',
    details: 'Email template "Q4 Performance Bonus Update" validated and saved as published.',
    ipAddress: '102.164.88.12',
    timestamp: '2026-06-10T10:00:00Z'
  },
  {
    id: 'log-4',
    organizationId: mockOrganization.id,
    action: 'Campaign Created',
    performedBy: 'Sarah Jenkins (Owner)',
    details: 'Campaign "Q4 Employee Bonus Phish Campaign" created and scheduled for dispatch.',
    ipAddress: '102.164.23.45',
    timestamp: '2026-06-14T11:15:00Z'
  },
  {
    id: 'log-5',
    organizationId: mockOrganization.id,
    action: 'Config Updated',
    performedBy: 'Sarah Jenkins (Owner)',
    details: 'Branding details updated. Organization logo changed.',
    ipAddress: '102.164.23.45',
    timestamp: '2026-06-16T15:05:00Z'
  },
  {
    id: 'log-6',
    organizationId: mockOrganization.id,
    action: 'Role Changed',
    performedBy: 'Sarah Jenkins (Owner)',
    details: 'User Michael Chen promoted to Security Analyst role.',
    ipAddress: '102.164.23.45',
    timestamp: '2026-06-17T09:30:00Z'
  },
  {
    id: 'log-7',
    organizationId: mockOrganization.id,
    action: 'Critical Click',
    performedBy: 'Risk Engine',
    details: 'Employee Amanda Pierce (Finance) triggered high threat warning: Entered passwords/credentials during "Q4 Employee Bonus Phish Campaign".',
    ipAddress: '192.168.4.15',
    timestamp: '2026-06-18T10:45:00Z'
  },
  {
    id: 'log-8',
    organizationId: mockOrganization.id,
    action: 'Training Completed',
    performedBy: 'MFA Course Provider',
    details: 'Employee Robert Miller (HR) completed course module "Multi-Factor Authentication (MFA) Essentials". Risk score decreased.',
    ipAddress: '12.44.112.98',
    timestamp: '2026-06-19T08:12:00Z'
  }
];

// 8. Notifications Setup
export const mockNotifications: NotificationAlert[] = [
  {
    id: 'ntf-1',
    organizationId: mockOrganization.id,
    type: 'critical_phish_click',
    title: 'Credential submission detected',
    message: 'Amanda Pierce (Finance) submitted passwords to Q4 Bonus Simulation.',
    read: false,
    timestamp: '2026-06-18T10:45:00Z',
    campaignId: 'camp-2',
    employeeId: 'emp-6'
  },
  {
    id: 'ntf-2',
    organizationId: mockOrganization.id,
    type: 'high_risk_employee',
    title: 'Critical Human Risk Alert',
    message: 'Sales Director Jason Vance has reached a risk score of 85 (Critical).',
    read: false,
    timestamp: '2026-06-19T06:30:00Z',
    employeeId: 'emp-12'
  },
  {
    id: 'ntf-3',
    organizationId: mockOrganization.id,
    type: 'campaign_completed',
    title: 'Simulation Campaign Completed',
    message: 'Office 365 Account Hijack Drill has finished. Final report generated.',
    read: true,
    timestamp: '2026-06-06T09:00:00Z',
    campaignId: 'camp-4'
  },
  {
    id: 'ntf-4',
    organizationId: mockOrganization.id,
    type: 'training_overdue',
    title: 'Training Overdue Warning',
    message: 'Operations department training compliance has dropped below 60%.',
    read: false,
    timestamp: '2026-06-19T00:01:00Z'
  },
  {
    id: 'ntf-5',
    organizationId: mockOrganization.id,
    type: 'new_user_invited',
    title: 'New Analyst Onboarded',
    message: 'Michael Chen invited as Security Analyst by Sarah Jenkins.',
    read: true,
    timestamp: '2026-06-17T09:30:00Z'
  }
];

// 9. Time-Series Analytics Snapshots (Last 30 Days)
export function generateAnalyticsSnapshots(): AnalyticsSnapshot[] {
  const snapshots: AnalyticsSnapshot[] = [];
  const baseDate = new Date('2026-05-20');

  // We construct a progressive improvement trend over 30 days
  for (let i = 0; i < 30; i++) {
    const currentDate = new Date(baseDate);
    currentDate.setDate(baseDate.getDate() + i);
    const dateStr = currentDate.toISOString().split('T')[0];

    // Simulating progress: click rate decreases, report rate increases, risk score drops
    const clickRate = Math.max(8.5, 28 - (i * 0.6) + Math.sin(i) * 2.5);
    const reportRate = Math.min(55.0, 15 + (i * 1.3) - Math.cos(i) * 3);
    const riskScore = Math.max(18, 56 - (i * 1.1) + Math.sin(i) * 1.8);
    const highRiskEmployees = Math.max(4, 18 - Math.floor(i / 2));
    const trainingCompletionRate = Math.min(84, 45 + Math.floor(i * 1.3));

    snapshots.push({
      organizationId: mockOrganization.id,
      date: dateStr,
      clickRate: parseFloat(clickRate.toFixed(1)),
      reportRate: parseFloat(reportRate.toFixed(1)),
      riskScore: parseFloat(riskScore.toFixed(1)),
      highRiskEmployees,
      trainingCompletionRate
    });
  }

  return snapshots;
}

export const mockAnalyticsSnapshots = generateAnalyticsSnapshots();

// 10. Generate Recipient Events (Detailed Timelines for Drawer)
export function generateEmployeeTimeline(employee: Employee): Array<{
  id: string;
  type: 'delivery' | 'open' | 'click' | 'credential' | 'report' | 'training';
  title: string;
  description: string;
  timestamp: string;
}> {
  const timeline: Array<{
    id: string;
    type: 'delivery' | 'open' | 'click' | 'credential' | 'report' | 'training';
    title: string;
    description: string;
    timestamp: string;
  }> = [];

  // camp-1 (MFA Reset Attack Simulation) - 30 days ago (Completed)
  const c1Date = '2026-05-20';
  timeline.push({
    id: `ev-${employee.id}-1a`,
    type: 'delivery',
    title: 'Phishing Email Received',
    description: 'Received simulation "Urgent MFA Reset Attack Simulation"',
    timestamp: `${c1Date}T09:02:00Z`
  });

  if (employee.clicks > 0 || employee.riskLevel === 'Critical' || employee.riskLevel === 'High') {
    timeline.push({
      id: `ev-${employee.id}-1b`,
      type: 'open',
      title: 'Phishing Email Opened',
      description: 'Opened simulation email "Urgent MFA Reset Attack Simulation"',
      timestamp: `${c1Date}T09:04:00Z`
    });
    timeline.push({
      id: `ev-${employee.id}-1c`,
      type: 'click',
      title: 'Phishing Link Clicked',
      description: 'Clicked login link in MFA Reset Attack Simulation',
      timestamp: `${c1Date}T09:05:00Z`
    });

    if (employee.credentialSubmissions > 0 || employee.riskLevel === 'Critical') {
      timeline.push({
        id: `ev-${employee.id}-1d`,
        type: 'credential',
        title: 'Credentials Submitted',
        description: 'Warning: Submitted Apex AD password credentials on simulated site',
        timestamp: `${c1Date}T09:06:00Z`
      });
      // Automated Training Assigned
      timeline.push({
        id: `ev-${employee.id}-1e`,
        type: 'training',
        title: 'Mandatory Course Assigned',
        description: 'Assigned "Multi-Factor Authentication (MFA) Essentials" due to simulation failure',
        timestamp: `${c1Date}T09:10:00Z`
      });
    }
  } else if (employee.reports > 0) {
    timeline.push({
      id: `ev-${employee.id}-1f`,
      type: 'report',
      title: 'Phishing Email Reported',
      description: 'Successfully flagged and reported email to SOC using ShieldIQ plugin',
      timestamp: `${c1Date}T09:15:00Z`
    });
  }

  // camp-4 (Office 365 Account Hijack Drill) - 15 days ago (Completed)
  const c4Date = '2026-06-04';
  timeline.push({
    id: `ev-${employee.id}-4a`,
    type: 'delivery',
    title: 'Phishing Email Received',
    description: 'Received simulation "Office 365 Account Hijack Drill"',
    timestamp: `${c4Date}T09:05:00Z`
  });

  if (employee.clicks > 1) {
    timeline.push({
      id: `ev-${employee.id}-4b`,
      type: 'open',
      title: 'Phishing Email Opened',
      description: 'Opened email "Office 365 Account Hijack Drill"',
      timestamp: `${c4Date}T09:07:00Z`
    });
    timeline.push({
      id: `ev-${employee.id}-4c`,
      type: 'click',
      title: 'Phishing Link Clicked',
      description: 'Clicked security confirmation link',
      timestamp: `${c4Date}T09:08:00Z`
    });
  } else if (employee.reports > 1) {
    timeline.push({
      id: `ev-${employee.id}-4d`,
      type: 'report',
      title: 'Phishing Email Reported',
      description: 'Reported Office 365 Account Hijack Drill to security team',
      timestamp: `${c4Date}T09:20:00Z`
    });
  }

  // Training logs
  if (employee.trainingCompleted > 0) {
    const courseIds = ['course-phishing', 'course-mfa', 'course-passwords', 'course-browsing', 'course-data'];
    for (let c = 0; c < Math.min(employee.trainingCompleted, courseIds.length); c++) {
      const course = mockCourses.find(co => co.id === courseIds[c]);
      if (course) {
        timeline.push({
          id: `ev-${employee.id}-t-${c}`,
          type: 'training',
          title: 'Training Module Completed',
          description: `Completed security awareness course: "${course.title}"`,
          timestamp: `2026-06-1${2 + c}T14:00:00Z`
        });
      }
    }
  }

  // Sort timeline by timestamp desc
  return timeline.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

// Restore original Math.random just to keep system tidy
Math.random = originalRandom;
