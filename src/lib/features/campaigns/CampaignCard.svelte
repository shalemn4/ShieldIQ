<script lang="ts">
  import type { Campaign } from '../../types';
  import { Mail, Calendar, Users, Percent, ShieldAlert } from '@lucide/svelte';

  let { campaign }: { campaign: Campaign } = $props();

  function getStatusBadge(status: Campaign['status']) {
    switch (status) {
      case 'Draft':
        return { text: 'Draft', classes: 'text-text-muted bg-border-dark border-border-dark/60' };
      case 'Scheduled':
        return { text: 'Scheduled', classes: 'text-brand-info bg-brand-info/10 border-brand-info/20' };
      case 'Running':
        return { text: 'Running', classes: 'text-brand-warning bg-brand-warning/10 border-brand-warning/20 animate-pulse' };
      case 'Completed':
        return { text: 'Completed', classes: 'text-brand-success bg-brand-success/10 border-brand-success/20' };
      case 'Archived':
        return { text: 'Archived', classes: 'text-text-muted bg-border-dark/30 border-border-dark/10' };
    }
  }

  function getRiskColor(impact: number) {
    if (impact <= 20) return 'text-brand-success';
    if (impact <= 50) return 'text-brand-warning';
    return 'text-brand-danger';
  }

  const badge = $derived(getStatusBadge(campaign.status));
</script>

<a
  href="/campaigns/{campaign.id}"
  class="block p-5 bg-card-bg border border-border-dark rounded-xl hover:border-text-muted/40 transition-all duration-200 group relative overflow-hidden"
>
  <!-- Border accent on hover -->
  <div class="absolute inset-x-0 top-0 h-[2px] bg-brand-info scale-x-0 group-hover:scale-x-100 transition-transform duration-200"></div>

  <!-- Header -->
  <div class="flex items-start justify-between gap-4 mb-4">
    <div class="min-w-0">
      <h3 class="text-sm font-bold text-text-primary group-hover:text-brand-info transition-colors truncate">
        {campaign.name}
      </h3>
      <p class="text-[10px] text-text-muted mt-0.5 flex items-center gap-1.5">
        <Calendar size={10} />
        <span>Launched: {campaign.launchDate || 'Unscheduled'}</span>
      </p>
    </div>
    <span class="text-[10px] font-semibold border px-2 py-0.5 rounded-md uppercase tracking-wider shrink-0 {badge.classes}">
      {badge.text}
    </span>
  </div>

  <!-- Quick Analytics Grid -->
  <div class="grid grid-cols-3 gap-3 pt-3 border-t border-border-dark/60 text-xs">
    <!-- Click Rate -->
    <div>
      <div class="text-text-muted text-[10px] font-medium flex items-center gap-1 mb-1">
        <Percent size={10} />
        <span>Clicks</span>
      </div>
      <div class="flex items-baseline gap-1">
        <span class="text-sm font-bold text-text-primary">{campaign.clickRate}%</span>
      </div>
      {#if campaign.status !== 'Draft' && campaign.status !== 'Scheduled'}
        <div class="w-full bg-border-dark h-1.5 rounded-full mt-1.5 overflow-hidden">
          <div class="bg-brand-danger h-full rounded-full" style="width: {campaign.clickRate}%"></div>
        </div>
      {/if}
    </div>

    <!-- Report Rate -->
    <div>
      <div class="text-text-muted text-[10px] font-medium flex items-center gap-1 mb-1">
        <Percent size={10} />
        <span>Reports</span>
      </div>
      <div class="flex items-baseline gap-1">
        <span class="text-sm font-bold text-text-primary">{campaign.reportRate}%</span>
      </div>
      {#if campaign.status !== 'Draft' && campaign.status !== 'Scheduled'}
        <div class="w-full bg-border-dark h-1.5 rounded-full mt-1.5 overflow-hidden">
          <div class="bg-brand-success h-full rounded-full" style="width: {campaign.reportRate}%"></div>
        </div>
      {/if}
    </div>

    <!-- Human Risk Level -->
    <div class="text-right">
      <div class="text-text-muted text-[10px] font-medium flex items-center justify-end gap-1 mb-1">
        <ShieldAlert size={10} />
        <span>Risk Index</span>
      </div>
      <div class="flex items-baseline justify-end gap-1">
        <span class="text-sm font-extrabold {getRiskColor(campaign.riskImpact)}">
          {campaign.status === 'Draft' || campaign.status === 'Scheduled' ? '—' : campaign.riskImpact}
        </span>
      </div>
    </div>
  </div>

  <!-- Recipients Badge Indicator -->
  <div class="mt-4 flex items-center gap-2 text-[10px] text-text-muted">
    <Users size={12} />
    <span>{campaign.recipientsCount} Target Employees</span>
    <span class="text-border-dark">•</span>
    <span>By {campaign.createdBy.split(' ')[0]}</span>
  </div>
</a>
