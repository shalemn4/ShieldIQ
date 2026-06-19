import { writable, derived } from 'svelte/store';
import type { Campaign, Employee, Organization, EmailTemplate, AuditLog, User } from '../types';
import {
  mockOrganization,
  mockCampaigns,
  mockEmployees,
  mockTemplates,
  mockAuditLogs
} from './db';

// --- Writable Stores ---
export const organization = writable<Organization>(mockOrganization);
export const campaigns = writable<Campaign[]>(mockCampaigns);
export const selectedCampaign = writable<Campaign | null>(null);
export const employees = writable<Employee[]>(mockEmployees);
export const templates = writable<EmailTemplate[]>(mockTemplates);
export const auditLogs = writable<AuditLog[]>(mockAuditLogs);

// Custom UI state stores
export const showThreatIndicators = writable<boolean>(false);
export const currentUserRole = writable<'Owner' | 'Admin' | 'SecurityAnalyst' | 'Manager' | 'Viewer'>('Owner');
export const isSearchOpen = writable<boolean>(false);

// Authenticated User Identity
export const currentUser = writable<User>({
  id: 'usr-sarah-1',
  organizationId: mockOrganization.id,
  name: 'Sarah Jenkins',
  email: 'sarah.jenkins@corp-apex.com',
  role: 'Owner',
  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
  lastLoginAt: new Date().toISOString()
});

// Sync user role with currentUser store automatically
currentUser.subscribe(user => {
  if (user) {
    currentUserRole.set(user.role);
  }
});

// --- Derived Stores ---

// 1. Total Employees
export const totalEmployees = derived(employees, $employees => $employees.length);

// 2. Average Click Rate
export const averageClickRate = derived(campaigns, $campaigns => {
  const activeCompleted = $campaigns.filter(c => c.status === 'Completed' || c.status === 'Running');
  if (activeCompleted.length === 0) return 0;
  const sum = activeCompleted.reduce((acc, c) => acc + c.clickRate, 0);
  return parseFloat((sum / activeCompleted.length).toFixed(1));
});

// 3. Average Report Rate
export const averageReportRate = derived(campaigns, $campaigns => {
  const activeCompleted = $campaigns.filter(c => c.status === 'Completed' || c.status === 'Running');
  if (activeCompleted.length === 0) return 0;
  const sum = activeCompleted.reduce((acc, c) => acc + c.reportRate, 0);
  return parseFloat((sum / activeCompleted.length).toFixed(1));
});

// 4. Organization Risk Score
export const organizationRiskScore = derived(employees, $employees => {
  if ($employees.length === 0) return 0;
  const sum = $employees.reduce((acc, e) => acc + e.riskScore, 0);
  return Math.round(sum / $employees.length);
});

// 5. Department Risk Breakdown
export const departmentRiskBreakdown = derived(employees, $employees => {
  const deptMap: Record<
    string,
    { employeesCount: number; sumRisk: number; clicks: number; reports: number; credentials: number }
  > = {};

  $employees.forEach(e => {
    if (!deptMap[e.department]) {
      deptMap[e.department] = { employeesCount: 0, sumRisk: 0, clicks: 0, reports: 0, credentials: 0 };
    }
    deptMap[e.department].employeesCount++;
    deptMap[e.department].sumRisk += e.riskScore;
    deptMap[e.department].clicks += e.clicks;
    deptMap[e.department].reports += e.reports;
    deptMap[e.department].credentials += e.credentialSubmissions;
  });

  return Object.keys(deptMap).map(name => {
    const data = deptMap[name];
    const avgRisk = Math.round(data.sumRisk / data.employeesCount);
    // Click and Report Rates calculated relative to typical campaign scale (approx 3 runs per employee)
    const possibleCampaings = Math.max(1, data.employeesCount * 3);
    return {
      department: name,
      employeesCount: data.employeesCount,
      riskScore: avgRisk,
      clicks: data.clicks,
      reports: data.reports,
      credentials: data.credentials,
      clickRate: parseFloat(((data.clicks / possibleCampaings) * 100).toFixed(1)),
      reportRate: parseFloat(((data.reports / possibleCampaings) * 100).toFixed(1)),
      riskLevel: avgRisk <= 20 ? 'Low' : avgRisk <= 40 ? 'Medium' : avgRisk <= 70 ? 'High' : 'Critical'
    };
  });
});

// 6. Campaign Statistics
export const campaignStatistics = derived(campaigns, $campaigns => {
  const total = $campaigns.length;
  const active = $campaigns.filter(c => c.status === 'Running').length;
  const completed = $campaigns.filter(c => c.status === 'Completed').length;
  const scheduled = $campaigns.filter(c => c.status === 'Scheduled').length;
  const draft = $campaigns.filter(c => c.status === 'Draft').length;
  const archived = $campaigns.filter(c => c.status === 'Archived').length;

  return { total, active, completed, scheduled, draft, archived };
});

// 7. High Risk Employees Count
export const highRiskEmployeesCount = derived(employees, $employees => {
  return $employees.filter(e => e.riskLevel === 'High' || e.riskLevel === 'Critical').length;
});
