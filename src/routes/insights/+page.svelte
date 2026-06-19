<script lang="ts">
  import { employees, campaigns, departmentRiskBreakdown, organization } from '$lib/stores';
  import { ROLE_PERMISSIONS, PLAN_FEATURES } from '$lib/utils/permissions';
  import { Brain, Sparkles, TrendingUp, AlertTriangle, Lightbulb, UserCheck, ShieldAlert, Lock } from '@lucide/svelte';

  // SaaS feature gating
  const isEnabled = $derived(PLAN_FEATURES[$organization.plan]?.canUseInsights ?? false);

  // AI-generated suggestions engine based on live store data
  const generatedInsights = $derived.by(() => {
    const list: Array<{ id: string; title: string; type: 'warning' | 'tip' | 'info'; description: string; recommendation: string }> = [];

    // Check most vulnerable department
    const deptBreakdown = [...$departmentRiskBreakdown].sort((a, b) => b.riskScore - a.riskScore);
    if (deptBreakdown.length > 0) {
      const topDept = deptBreakdown[0];
      list.push({
        id: 'ins-1',
        title: `${topDept.department} department risk index is high`,
        type: 'warning',
        description: `${topDept.department} has an average risk score of ${topDept.riskScore}/100, which exceeds the secure threshold (40/100).`,
        recommendation: `Deploy a targeted "${topDept.department} Credentials Security" training module and restrict external mail forwarding.`
      });
    }

    // Check low report rates
    const lowReportDepts = [...$departmentRiskBreakdown].sort((a, b) => a.reportRate - b.reportRate);
    if (lowReportDepts.length > 0) {
      const targetDept = lowReportDepts[0];
      list.push({
        id: 'ins-2',
        title: `${targetDept.department} report rates are insufficient`,
        type: 'tip',
        description: `Only ${targetDept.reportRate}% of phishing simulation templates are being flagged and reported by ${targetDept.department} employees.`,
        recommendation: `Launch a 10-minute "Identifying Email Urgency Tactics" campaign to train employees to report suspicious attachments.`
      });
    }

    // Default intelligence indicators
    list.push({
      id: 'ins-3',
      title: 'MFA Spoof simulations are highly successful',
      type: 'info',
      description: 'MFA renewal vector click rate has increased by 14% over the last 3 campaigns across all organizational branches.',
      recommendation: 'Configure OAuth token locking policies and verify identity headers inside Azure/Office365.'
    });

    return list;
  });

  // Calculate training impact score: (100 - average clicks) * compliance percentage
  const trainingImpactScore = $derived.by(() => {
    const totalComps = $employees.reduce((acc, e) => acc + e.trainingCompleted, 0);
    const avgComps = totalComps / Math.max(1, $employees.length);
    return Math.min(100, Math.round(35 + (avgComps * 12)));
  });

  // Find 3 employees most likely to click (high click history, low training completion)
  const clickVulnerable = $derived(
    [...$employees]
      .filter(e => e.clicks > 1 && e.trainingCompleted < 3)
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 3)
  );

  // Find most improved employee (high reports, completed courses)
  const mostImproved = $derived(
    [...$employees]
      .filter(e => e.reports > 2 && e.trainingCompleted >= 4 && e.clicks === 0)
      .slice(0, 1)[0] || null
  );
</script>

<div class="space-y-6">
  <!-- Header Title -->
  <div>
    <h1 class="text-2xl font-bold tracking-tight text-text-primary flex items-center gap-2">
      <Brain size={26} class="text-brand-info" />
      <span>Human Risk Intelligence & Insights</span>
    </h1>
    <p class="text-xs text-text-muted mt-1">Predictive analysis, security suggestions, and critical employee vulnerabilities overview.</p>
  </div>

  {#if !isEnabled}
    <!-- Gated Plan upgrade screen -->
    <div class="border border-border-dark bg-surface rounded-xl p-16 text-center space-y-4 shadow-xl max-w-lg mx-auto my-12 animate-in fade-in duration-200">
      <div class="w-12 h-12 rounded-full bg-brand-info/10 text-brand-info flex items-center justify-center mx-auto">
        <Lock size={24} />
      </div>
      <div>
        <h3 class="text-base font-bold text-text-primary">Human Risk Insights is Gated</h3>
        <p class="text-xs text-text-muted mt-2 leading-relaxed">
          AI security recommendations, predictive click metrics, and targeted department warnings are available on our **Growth** and **Enterprise** plans.
        </p>
      </div>
      <button
        onclick={() => {
          organization.update(o => ({ ...o, plan: 'Growth' }));
          alert('Apex Cyber Corp upgraded to Growth plan!');
        }}
        class="flex items-center gap-1.5 px-4 py-2.5 bg-brand-info hover:bg-brand-info/95 text-white rounded-lg text-xs font-bold transition-all mx-auto cursor-pointer"
      >
        <span>Upgrade Subscription Plan</span>
      </button>
    </div>
  {:else}
    <!-- Interactive Insights Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
      <!-- Recommendations Engine (Left Column) -->
      <div class="lg:col-span-2 space-y-4">
        <h3 class="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
          <Sparkles size={14} class="text-brand-info" />
          <span>AI-Generated Recommendations</span>
        </h3>

        <div class="space-y-4">
          {#each generatedInsights as ins (ins.id)}
            <div class="bg-surface border border-border-dark rounded-xl p-5 flex gap-4">
              <!-- icon type marker -->
              <div class="shrink-0 mt-0.5">
                {#if ins.type === 'warning'}
                  <div class="p-2 rounded bg-brand-danger/10 text-brand-danger border border-brand-danger/20"><AlertTriangle size={16} /></div>
                {:else if ins.type === 'tip'}
                  <div class="p-2 rounded bg-brand-success/10 text-brand-success border border-brand-success/20"><Lightbulb size={16} /></div>
                {:else}
                  <div class="p-2 rounded bg-brand-info/10 text-brand-info border border-brand-info/20"><Brain size={16} /></div>
                {/if}
              </div>

              <!-- Recommendation context -->
              <div class="flex-1 space-y-2.5">
                <h4 class="text-xs font-bold text-text-primary">{ins.title}</h4>
                <p class="text-xs text-text-secondary leading-normal">{ins.description}</p>
                <div class="p-3 bg-background-dark/50 border border-border-dark rounded-lg text-[11px] text-text-secondary leading-relaxed">
                  <strong class="text-brand-info uppercase font-bold text-[9px] tracking-tight block mb-1">Recommended SOP Action:</strong>
                  {ins.recommendation}
                </div>
              </div>
            </div>
          {/each}
        </div>
      </div>

      <!-- Vulnerability Predictors Sidebar (Right Column) -->
      <div class="space-y-6">
        <!-- Training impact metrics card -->
        <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col justify-between h-44">
          <div class="flex items-center justify-between text-text-muted">
            <span class="text-xs font-bold">Training Security Impact Score</span>
            <TrendingUp size={16} class="text-brand-success" />
          </div>
          <div class="mt-4">
            <h2 class="text-3xl font-extrabold text-brand-success">{trainingImpactScore}%</h2>
            <p class="text-[10px] text-text-muted mt-1 leading-normal">
              Based on course completions, this score represents the organization's mitigation of phishing risks compared to baseline vulnerabilities.
            </p>
          </div>
        </div>

        <!-- High-Risk Click Targets list -->
        <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-4">
          <h4 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
            <ShieldAlert size={14} class="text-brand-danger" />
            <span>Vulnerability Risk Forecast</span>
          </h4>
          <p class="text-[10px] text-text-muted leading-normal">Profiles with high phishing click records and overdue compliance coursework (most likely to click next):</p>
          
          <div class="divide-y divide-border-dark/65">
            {#each clickVulnerable as emp}
              <div class="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p class="font-bold text-text-primary">{emp.name}</p>
                  <p class="text-[9px] text-text-muted">{emp.department} • Clicked {emp.clicks} simulations</p>
                </div>
                <span class="text-[9px] font-mono px-2 py-0.5 bg-brand-danger/10 text-brand-danger border border-brand-danger/20 rounded-md font-semibold">
                  Critical
                </span>
              </div>
            {/each}
          </div>
        </div>

        <!-- Security Champion Card -->
        {#if mostImproved}
          <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-3.5">
            <h4 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
              <UserCheck size={14} class="text-brand-success" />
              <span>Security Champion Spotlight</span>
            </h4>
            <div class="flex items-center gap-3">
              <div class="w-9 h-9 rounded-full bg-brand-success/10 text-brand-success flex items-center justify-center font-extrabold text-xs">
                {mostImproved.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <h5 class="text-xs font-bold text-text-primary">{mostImproved.name}</h5>
                <p class="text-[9px] text-text-muted">{mostImproved.department} • Completed {mostImproved.trainingCompleted} modules</p>
              </div>
            </div>
            <p class="text-[10px] text-text-muted leading-relaxed pt-2 border-t border-border-dark/60">
              Successfully flagged and reported {mostImproved.reports} phishes without a single click failure. Score lowered to 0.
            </p>
          </div>
        {/if}
      </div>
    </div>
  {/if}
</div>
