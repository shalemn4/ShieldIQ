export const RISK_WEIGHTS = {
  OPEN_EMAIL: 5,
  CLICK_LINK: 20,
  SUBMIT_CREDENTIALS: 50,
  REPORT_EMAIL: -25,
  COMPLETE_TRAINING: -15
};

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Critical';

/**
 * Calculates risk level based on the risk score
 */
export function getRiskLevel(score: number): RiskLevel {
  if (score <= 20) return 'Low';
  if (score <= 40) return 'Medium';
  if (score <= 70) return 'High';
  return 'Critical';
}

/**
 * Calculates a dynamic risk score for an employee based on metrics
 */
export function calculateRiskScore(params: {
  clicks: number;
  credentialSubmissions: number;
  reports: number;
  trainingCompleted: number;
  opens?: number;
}): number {
  const { clicks, credentialSubmissions, reports, trainingCompleted, opens = 0 } = params;

  let score = 30; // base score for a neutral employee

  score += clicks * RISK_WEIGHTS.CLICK_LINK;
  score += credentialSubmissions * RISK_WEIGHTS.SUBMIT_CREDENTIALS;
  score += opens * RISK_WEIGHTS.OPEN_EMAIL;
  score += reports * RISK_WEIGHTS.REPORT_EMAIL;
  score += trainingCompleted * RISK_WEIGHTS.COMPLETE_TRAINING;

  // Clamp the score between 0 and 100
  return Math.max(0, Math.min(100, score));
}

/**
 * Returns color classes for risk levels to maintain UI consistency
 */
export function getRiskColorClass(level: RiskLevel): {
  bg: string;
  text: string;
  border: string;
} {
  switch (level) {
    case 'Low':
      return {
        bg: 'bg-brand-success/10',
        text: 'text-brand-success',
        border: 'border-brand-success/20'
      };
    case 'Medium':
      return {
        bg: 'bg-brand-warning/10',
        text: 'text-brand-warning',
        border: 'border-brand-warning/20'
      };
    case 'High':
      return {
        bg: 'bg-brand-danger/10',
        text: 'text-brand-danger',
        border: 'border-brand-danger/20'
      };
    case 'Critical':
      return {
        bg: 'bg-purple-500/10',
        text: 'text-purple-400',
        border: 'border-purple-500/20'
      };
  }
}
export function getRiskColor(score: number): string {
  if (score <= 20) return '#22C55E'; // Success Green
  if (score <= 40) return '#F59E0B'; // Warning Amber
  if (score <= 70) return '#EF4444'; // Danger Red
  return '#A855F7'; // Purple for Critical
}
