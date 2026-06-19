import type { Campaign, Employee, EmailTemplate, AuditLog } from '../types';

/**
 * Searches across campaigns by name, status, or author
 */
export function searchCampaigns(list: Campaign[], query: string): Campaign[] {
  if (!query) return list;
  const q = query.toLowerCase().trim();
  return list.filter(item => 
    item.name.toLowerCase().includes(q) ||
    item.status.toLowerCase().includes(q) ||
    item.createdBy.toLowerCase().includes(q)
  );
}

/**
 * Searches across employees by name, email, or department
 */
export function searchEmployees(list: Employee[], query: string): Employee[] {
  if (!query) return list;
  const q = query.toLowerCase().trim();
  return list.filter(item =>
    item.name.toLowerCase().includes(q) ||
    item.email.toLowerCase().includes(q) ||
    item.department.toLowerCase().includes(q) ||
    item.riskLevel.toLowerCase().includes(q)
  );
}

/**
 * Searches across email templates by name, subject, or email headers
 */
export function searchTemplates(list: EmailTemplate[], query: string): EmailTemplate[] {
  if (!query) return list;
  const q = query.toLowerCase().trim();
  return list.filter(item =>
    item.name.toLowerCase().includes(q) ||
    item.subject.toLowerCase().includes(q) ||
    item.senderName.toLowerCase().includes(q) ||
    item.senderEmail.toLowerCase().includes(q)
  );
}

/**
 * Searches across platform activity audit logs
 */
export function searchAuditLogs(list: AuditLog[], query: string): AuditLog[] {
  if (!query) return list;
  const q = query.toLowerCase().trim();
  return list.filter(item =>
    item.action.toLowerCase().includes(q) ||
    item.performedBy.toLowerCase().includes(q) ||
    item.details.toLowerCase().includes(q) ||
    item.ipAddress.includes(q)
  );
}

export interface GlobalSearchResult {
  type: 'campaign' | 'employee' | 'template' | 'audit_log';
  id: string;
  title: string;
  subtitle: string;
  url: string;
}

/**
 * Performs a global search across all entities to simulate ⌘K OpenSearch query response.
 */
export function searchGlobal(params: {
  campaigns: Campaign[];
  employees: Employee[];
  templates: EmailTemplate[];
  auditLogs: AuditLog[];
  query: string;
}): GlobalSearchResult[] {
  const { campaigns, employees, templates, auditLogs, query } = params;
  if (!query) return [];

  const results: GlobalSearchResult[] = [];

  // Search campaigns
  searchCampaigns(campaigns, query).slice(0, 4).forEach(c => {
    results.push({
      type: 'campaign',
      id: c.id,
      title: c.name,
      subtitle: `Campaign • Status: ${c.status} • Risk: ${c.riskImpact}%`,
      url: `/campaigns/${c.id}`
    });
  });

  // Search employees
  searchEmployees(employees, query).slice(0, 4).forEach(e => {
    results.push({
      type: 'employee',
      id: e.id,
      title: e.name,
      subtitle: `Employee • ${e.department} • Risk: ${e.riskScore} (${e.riskLevel})`,
      url: `/employees?id=${e.id}`
    });
  });

  // Search templates
  searchTemplates(templates, query).slice(0, 3).forEach(t => {
    results.push({
      type: 'template',
      id: t.id,
      title: t.name,
      subtitle: `Email Template • Subj: "${t.subject}"`,
      url: `/email-builder?id=${t.id}`
    });
  });

  // Search audit logs
  searchAuditLogs(auditLogs, query).slice(0, 3).forEach(a => {
    results.push({
      type: 'audit_log',
      id: a.id,
      title: a.action,
      subtitle: `Audit Log • By ${a.performedBy} • ${a.details.substring(0, 40)}...`,
      url: `/audit`
    });
  });

  return results;
}
