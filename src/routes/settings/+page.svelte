<script lang="ts">
  import { organization, auditLogs, currentUser } from '$lib/stores';
  import { ROLE_PERMISSIONS } from '$lib/utils/permissions';
  import { Settings, Image, Shield, Bell, Users, Save, Check, RefreshCw } from '@lucide/svelte';

  let currentOrg = $state({
    name: '',
    logo: '',
    plan: 'Growth' as any,
    riskThresholdLow: 20,
    riskThresholdMedium: 40,
    riskThresholdHigh: 70
  });

  // Load organization store value on initialization
  $effect(() => {
    currentOrg = {
      name: $organization.name,
      logo: $organization.logo,
      plan: $organization.plan,
      riskThresholdLow: $organization.settings.riskThresholdLow,
      riskThresholdMedium: $organization.settings.riskThresholdMedium,
      riskThresholdHigh: $organization.settings.riskThresholdHigh
    };
  });

  let savedSuccess = $state(false);

  function handleSave() {
    // Write changes back to the global store
    organization.update(org => {
      return {
        ...org,
        name: currentOrg.name,
        logo: currentOrg.logo,
        plan: currentOrg.plan,
        settings: {
          ...org.settings,
          riskThresholdLow: currentOrg.riskThresholdLow,
          riskThresholdMedium: currentOrg.riskThresholdMedium,
          riskThresholdHigh: currentOrg.riskThresholdHigh
        }
      };
    });

    // Write to audit log
    auditLogs.update(logs => [{
      id: `log-${Date.now()}`,
      organizationId: $organization.id,
      action: 'Config Updated',
      performedBy: $currentUser.name,
      details: `Settings updated: Name to "${currentOrg.name}", Tier to "${currentOrg.plan}".`,
      ipAddress: '102.164.23.45',
      timestamp: new Date().toISOString()
    }, ...logs]);

    savedSuccess = true;
    setTimeout(() => {
      savedSuccess = false;
    }, 2500);
  }

  // Toggle SaaS tier simulation directly
  function handlePlanCycle(newPlan: 'Starter' | 'Growth' | 'Enterprise') {
    currentOrg.plan = newPlan;
    handleSave();
  }
</script>

<div class="space-y-6 max-w-4xl">
  <!-- Title / Save Alerts -->
  <div class="flex items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-text-primary flex items-center gap-2">
        <Settings size={26} class="text-brand-info" />
        <span>Platform Settings</span>
      </h1>
      <p class="text-xs text-text-muted mt-1">Configure company profiles, active subscription levels, risk thresholds, and notification routes.</p>
    </div>

    <!-- Save triggers -->
    <div class="flex items-center gap-2">
      {#if savedSuccess}
        <span class="text-xs text-brand-success flex items-center gap-1 animate-in fade-in duration-100 font-semibold mr-2">
          <Check size={14} />
          <span>Policies Saved!</span>
        </span>
      {/if}
      
      <button
        onclick={handleSave}
        class="flex items-center gap-1.5 px-4 py-2 bg-brand-info hover:bg-brand-info/95 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
      >
        <Save size={14} />
        <span>Save Changes</span>
      </button>
    </div>
  </div>

  <div class="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
    <!-- Left Navigation Sections list -->
    <div class="md:col-span-1 bg-surface border border-border-dark rounded-xl p-2.5 space-y-1 select-none">
      <div class="px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">Configuration Menu</div>
      <button class="w-full text-left px-3.5 py-2 rounded-lg text-xs font-semibold bg-border-dark text-text-primary">Corporate Settings</button>
      <button onclick={() => alert('SSO & Azure Active Directory syncing requires enterprise configuration.')} class="w-full text-left px-3.5 py-2 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-border-dark/30 transition-colors">AD / SSO Integration</button>
      <button onclick={() => alert('Alert notifications channels requires Slack/Teams webhook permissions.')} class="w-full text-left px-3.5 py-2 rounded-lg text-xs text-text-secondary hover:text-text-primary hover:bg-border-dark/30 transition-colors">Webhook Connectors</button>
    </div>

    <!-- Right Settings Inputs Forms -->
    <div class="md:col-span-2 space-y-6">
      <!-- General & Branding -->
      <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-4">
        <h3 class="text-xs font-bold text-text-primary flex items-center gap-1.5 border-b border-border-dark pb-3">
          <Image size={14} class="text-brand-info" />
          <span>Profile & Corporate Branding</span>
        </h3>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div class="space-y-1.5">
            <label for="orgName" class="font-semibold text-text-secondary">Company Name</label>
            <input
              id="orgName"
              type="text"
              bind:value={currentOrg.name}
              class="w-full px-3 py-2 bg-background-dark/50 border border-border-dark rounded-lg text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
              placeholder="Apex Cyber Corp"
            />
          </div>

          <div class="space-y-1.5">
            <label for="orgLogo" class="font-semibold text-text-secondary">Logo Asset URL</label>
            <input
              id="orgLogo"
              type="text"
              bind:value={currentOrg.logo}
              class="w-full px-3 py-2 bg-background-dark/50 border border-border-dark rounded-lg text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden font-mono text-[10px]"
            />
          </div>
        </div>
      </div>

      <!-- Human Risk Policies and Thresholds -->
      <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-4">
        <h3 class="text-xs font-bold text-text-primary flex items-center gap-1.5 border-b border-border-dark pb-3">
          <Shield size={14} class="text-brand-info" />
          <span>Vulnerability Risk Thresholds</span>
        </h3>

        <div class="grid grid-cols-3 gap-4 text-xs">
          <div class="space-y-1.5">
            <label for="lowRisk" class="font-semibold text-text-secondary">Low Risk Threshold</label>
            <input
              id="lowRisk"
              type="number"
              bind:value={currentOrg.riskThresholdLow}
              class="w-full px-3 py-2 bg-background-dark/50 border border-border-dark rounded-lg text-text-primary focus:outline-hidden text-center"
            />
          </div>

          <div class="space-y-1.5">
            <label for="medRisk" class="font-semibold text-text-secondary">Medium Risk Threshold</label>
            <input
              id="medRisk"
              type="number"
              bind:value={currentOrg.riskThresholdMedium}
              class="w-full px-3 py-2 bg-background-dark/50 border border-border-dark rounded-lg text-text-primary focus:outline-hidden text-center"
            />
          </div>

          <div class="space-y-1.5">
            <label for="highRisk" class="font-semibold text-text-secondary">High Risk Threshold</label>
            <input
              id="highRisk"
              type="number"
              bind:value={currentOrg.riskThresholdHigh}
              class="w-full px-3 py-2 bg-background-dark/50 border border-border-dark rounded-lg text-text-primary focus:outline-hidden text-center"
            />
          </div>
        </div>
        <p class="text-[10px] text-text-muted leading-relaxed">
          These limits determine employee categorizations (Low, Medium, High, Critical) based on weighted risk scores generated in drills.
        </p>
      </div>

      <!-- Plan / Subscription Management -->
      <div class="bg-surface border border-border-dark rounded-xl p-5 space-y-4">
        <h3 class="text-xs font-bold text-text-primary flex items-center gap-1.5 border-b border-border-dark pb-3">
          <RefreshCw size={14} class="text-brand-info" />
          <span>SaaS Plan Subscription Tier</span>
        </h3>

        <div class="grid grid-cols-3 gap-4 text-xs text-center select-none">
          {#each ['Starter', 'Growth', 'Enterprise'] as p}
            {@const isActive = currentOrg.plan === p}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div
              onclick={() => handlePlanCycle(p as any)}
              class="p-4 border rounded-xl cursor-pointer transition-all duration-150 flex flex-col justify-between h-28
              {isActive
                ? 'border-brand-info bg-brand-info/5 text-text-primary'
                : 'border-border-dark bg-background-dark/40 text-text-muted hover:border-text-muted/40'}"
            >
              <span class="font-bold text-text-primary">{p}</span>
              <span class="text-[9px] uppercase font-mono mt-2 block">
                {p === 'Starter' ? 'Basic Features' : p === 'Growth' ? 'Insights + Search' : 'Unlimited Runs'}
              </span>
              {#if isActive}
                <span class="text-[9px] text-brand-info font-bold uppercase tracking-wider mt-1.5">Active Tier</span>
              {/if}
            </div>
          {/each}
        </div>
        <p class="text-[10px] text-text-muted leading-relaxed">
          Switching tiers dynamically toggles platform feature flags (e.g. ⌘K Command palette search, reports extraction, `/insights` predictions charts).
        </p>
      </div>
    </div>
  </div>
</div>
