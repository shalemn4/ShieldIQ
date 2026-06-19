<script lang="ts">
  import { onMount } from 'svelte';
  import {
    employees,
    campaigns,
    organization,
    totalEmployees,
    averageClickRate,
    averageReportRate,
    organizationRiskScore,
    departmentRiskBreakdown,
    highRiskEmployeesCount
  } from '$lib/stores';
  import { notifications } from '$lib/stores/notifications';
  import { mockAnalyticsSnapshots } from '$lib/stores/db';
  import { getRiskColorClass } from '$lib/utils/risk-engine';
  import Chart from 'chart.js/auto';
  import {
    Shield,
    Users,
    Mail,
    AlertOctagon,
    Percent,
    Volume2,
    ShieldAlert,
    Activity,
    CheckCircle,
    Brain,
    TrendingDown,
    Flame,
    ArrowUpRight
  } from '@lucide/svelte';

  // Chart Canvas Binds
  let riskChartCanvas = $state<HTMLCanvasElement | null>(null);
  let performanceChartCanvas = $state<HTMLCanvasElement | null>(null);

  let riskChartInstance: Chart | null = null;
  let performanceChartInstance: Chart | null = null;

  // Render analytics charts
  function renderCharts() {
    const dates = mockAnalyticsSnapshots.map(s => s.date.substring(5)); // just MM-DD
    const riskScores = mockAnalyticsSnapshots.map(s => s.riskScore);
    const clickRates = mockAnalyticsSnapshots.map(s => s.clickRate);
    const reportRates = mockAnalyticsSnapshots.map(s => s.reportRate);

    // 1. Risk Score Trend Chart
    if (riskChartCanvas) {
      if (riskChartInstance) riskChartInstance.destroy();
      riskChartInstance = new Chart(riskChartCanvas, {
        type: 'line',
        data: {
          labels: dates,
          datasets: [{
            label: 'Organization Risk Score',
            data: riskScores,
            borderColor: '#3B82F6',
            backgroundColor: 'rgba(59, 130, 246, 0.05)',
            fill: true,
            tension: 0.35,
            borderWidth: 2,
            pointRadius: 0
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#7A7A7A', font: { size: 9 } }
            },
            y: {
              min: 0,
              max: 100,
              grid: { color: 'rgba(42, 42, 42, 0.4)' },
              ticks: { color: '#7A7A7A', font: { size: 9 } }
            }
          }
        }
      });
    }

    // 2. Click vs Report rates compare chart
    if (performanceChartCanvas) {
      if (performanceChartInstance) performanceChartInstance.destroy();
      performanceChartInstance = new Chart(performanceChartCanvas, {
        type: 'line',
        data: {
          labels: dates,
          datasets: [
            {
              label: 'Click Rate',
              data: clickRates,
              borderColor: '#EF4444',
              backgroundColor: 'transparent',
              tension: 0.3,
              borderWidth: 2,
              pointRadius: 0
            },
            {
              label: 'Report Rate',
              data: reportRates,
              borderColor: '#22C55E',
              backgroundColor: 'transparent',
              tension: 0.3,
              borderWidth: 2,
              pointRadius: 0
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: '#B3B3B3', font: { size: 9 } }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#7A7A7A', font: { size: 9 } }
            },
            y: {
              min: 0,
              grid: { color: 'rgba(42, 42, 42, 0.4)' },
              ticks: { color: '#7A7A7A', font: { size: 9 } }
            }
          }
        }
      });
    }
  }

  // Reactive redraw triggers
  $effect(() => {
    if (mockAnalyticsSnapshots.length > 0 && (riskChartCanvas || performanceChartCanvas)) {
      renderCharts();
    }
  });

  onMount(() => {
    return () => {
      riskChartInstance?.destroy();
      performanceChartInstance?.destroy();
    };
  });

  // Top 5 highest risk employees
  const topRiskyEmployees = $derived(
    [...$employees]
      .sort((a, b) => b.riskScore - a.riskScore)
      .slice(0, 5)
  );

  // Active running campaigns count
  const activeCampaignsCount = $derived($campaigns.filter(c => c.status === 'Running').length);

  // System Health state indicators
  const healthStates = [
    { name: 'Go API Gateway', status: 'Healthy', latency: '12ms' },
    { name: 'OpenSearch Index', status: 'Healthy', documents: '184k' },
    { name: 'Sim SQS Queue Broker', status: 'Healthy', lag: '0' },
    { name: 'Risk Analytics Engine', status: 'Healthy', load: '4%' }
  ];
</script>

<div class="space-y-6">
  <!-- Title Section -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-text-primary">Executive Posture Overview</h1>
      <p class="text-xs text-text-muted mt-1">
        Apex Cyber Corp human security risk intelligence dashboard. Active Plan: <span class="text-brand-info font-bold">{$organization.plan}</span>
      </p>
    </div>
    
    <!-- Header Quick Actions -->
    <a href="/insights" class="flex items-center gap-1.5 px-3 py-1.5 bg-brand-info/10 text-brand-info border border-brand-info/20 hover:bg-brand-info/20 rounded-lg text-xs font-semibold transition-colors cursor-pointer">
      <Brain size={14} />
      <span>View Predictions & Insights</span>
      <ArrowUpRight size={12} />
    </a>
  </div>

  <!-- KPI Cards Grid -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-6">
    <!-- Total users -->
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex flex-col justify-between">
      <div class="flex items-center justify-between text-text-muted"><span class="text-[10px] font-bold uppercase tracking-wider">Target Profiles</span><Users size={16} /></div>
      <div class="mt-4"><h3 class="text-2xl font-extrabold text-text-primary">{$totalEmployees}</h3><p class="text-[9px] text-text-muted mt-0.5">Across 5 departments</p></div>
    </div>

    <!-- Active campaigns -->
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex flex-col justify-between">
      <div class="flex items-center justify-between text-text-muted"><span class="text-[10px] font-bold uppercase tracking-wider">Active Drills</span><Mail size={16} /></div>
      <div class="mt-4"><h3 class="text-2xl font-extrabold text-brand-warning">{activeCampaignsCount}</h3><p class="text-[9px] text-text-muted mt-0.5">Simulation running</p></div>
    </div>

    <!-- Org Risk Score -->
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex flex-col justify-between">
      <div class="flex items-center justify-between text-text-muted"><span class="text-[10px] font-bold uppercase tracking-wider">Risk Index</span><Shield size={16} /></div>
      <div class="mt-4"><h3 class="text-2xl font-extrabold text-brand-danger">{$organizationRiskScore} <span class="text-xs font-normal text-text-muted">/100</span></h3><p class="text-[9px] text-text-muted mt-0.5">Weighted department average</p></div>
    </div>

    <!-- Click Rate -->
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex flex-col justify-between">
      <div class="flex items-center justify-between text-text-muted"><span class="text-[10px] font-bold uppercase tracking-wider">Click Rate</span><Percent size={16} /></div>
      <div class="mt-4"><h3 class="text-2xl font-extrabold text-text-primary">{$averageClickRate}%</h3><p class="text-[9px] text-text-muted mt-0.5">Failures per simulation</p></div>
    </div>

    <!-- Report Rate -->
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex flex-col justify-between">
      <div class="flex items-center justify-between text-text-muted"><span class="text-[10px] font-bold uppercase tracking-wider">Report Rate</span><CheckCircle size={16} /></div>
      <div class="mt-4"><h3 class="text-2xl font-extrabold text-brand-success">{$averageReportRate}%</h3><p class="text-[9px] text-text-muted mt-0.5">Simulations reported</p></div>
    </div>

    <!-- High Risk employees -->
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex flex-col justify-between">
      <div class="flex items-center justify-between text-text-muted"><span class="text-[10px] font-bold uppercase tracking-wider">Vulnerable</span><AlertOctagon size={16} /></div>
      <div class="mt-4"><h3 class="text-2xl font-extrabold text-brand-danger">{$highRiskEmployeesCount}</h3><p class="text-[9px] text-text-muted mt-0.5">High/Critical users</p></div>
    </div>
  </div>

  <!-- Primary Analytics Trend Charts -->
  <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
    <!-- Risk Evolution Line Chart -->
    <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-xs font-bold text-text-primary">Organization Human Risk score Trend (30 Days)</h3>
        <span class="text-[10px] text-brand-success flex items-center gap-0.5 font-medium"><TrendingDown size={10} /><span>Decreased 28%</span></span>
      </div>
      <div class="h-64">
        <canvas bind:this={riskChartCanvas}></canvas>
      </div>
    </div>

    <!-- Click vs Report Trend line chart -->
    <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col">
      <h3 class="text-xs font-bold text-text-primary mb-4">Simulation Clicks vs Reporting Trends (30 Days)</h3>
      <div class="h-64">
        <canvas bind:this={performanceChartCanvas}></canvas>
      </div>
    </div>
  </div>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
    <!-- Left: Department Risk breakdowns -->
    <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-4">
      <h3 class="text-xs font-bold text-text-primary">Department Risk Breakdown</h3>
      <div class="space-y-3.5">
        {#each $departmentRiskBreakdown as dept}
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-text-secondary">{dept.department}</span>
              <span class="font-mono text-text-muted">{dept.riskScore} Risk Index ({dept.employeesCount} users)</span>
            </div>
            <div class="w-full bg-border-dark h-2 rounded-full overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-300
                {dept.riskLevel === 'Low' ? 'bg-brand-success' :
                 dept.riskLevel === 'Medium' ? 'bg-brand-warning' :
                 dept.riskLevel === 'High' ? 'bg-brand-danger' : 'bg-purple-500'}"
                style="width: {dept.riskScore}%"
              ></div>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <!-- Center: Top 5 Highest Risk Employees list -->
    <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-4">
      <h3 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
        <Flame size={14} class="text-brand-danger animate-pulse" />
        <span>Vulnerable Employees Index</span>
      </h3>

      <div class="divide-y divide-border-dark/65">
        {#each topRiskyEmployees as emp}
          {@const badge = getRiskColorClass(emp.riskLevel)}
          <div class="py-2.5 flex items-center justify-between text-xs">
            <div>
              <p class="font-bold text-text-primary">{emp.name}</p>
              <p class="text-[9px] text-text-muted">{emp.department} • Clicked {emp.clicks} phish</p>
            </div>
            <div class="flex items-center gap-2">
              <span class="font-mono font-bold text-text-secondary">{emp.riskScore}</span>
              <span class="text-[8px] font-mono px-1.5 py-0.5 border rounded-md font-bold uppercase {badge.bg} {badge.text} {badge.border}">
                {emp.riskLevel}
              </span>
            </div>
          </div>
        {/each}
      </div>
    </div>

    <!-- Right: Recent Security Alerts Feed -->
    <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-4">
      <h3 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
        <Volume2 size={14} class="text-brand-info" />
        <span>Recent Activity Logs</span>
      </h3>

      <div class="space-y-3 max-h-60 overflow-y-auto pr-1">
        {#each $notifications.slice(0, 4) as alert}
          <div class="p-2.5 bg-background-dark/40 border border-border-dark rounded-lg text-[10px] space-y-1">
            <div class="flex items-center justify-between">
              <span class="font-bold text-text-primary uppercase tracking-tight">{alert.title}</span>
              <span class="text-text-muted font-mono">
                {new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
            <p class="text-text-secondary leading-normal">{alert.message}</p>
          </div>
        {/each}
      </div>
    </div>
  </div>

  <!-- System Health Status Widget (Footer Row) -->
  <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-3.5">
    <h3 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
      <Activity size={14} class="text-brand-success" />
      <span>Platform Cloud Services Status</span>
    </h3>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
      {#each healthStates as service}
        <div class="p-3 bg-background-dark/50 border border-border-dark rounded-lg flex items-center justify-between">
          <div>
            <p class="font-bold text-text-secondary leading-tight">{service.name}</p>
            <p class="text-[9px] text-text-muted mt-1">
              {#if service.latency} Latency: {service.latency}
              {:else if service.documents} Docs: {service.documents}
              {:else if service.lag} Lag: {service.lag}
              {:else} CPU: {service.load}
              {/if}
            </p>
          </div>
          <span class="text-[9px] font-mono font-extrabold uppercase px-2 py-0.5 bg-brand-success/10 text-brand-success border border-brand-success/20 rounded-md">
            {service.status}
          </span>
        </div>
      {/each}
    </div>
  </div>
</div>
