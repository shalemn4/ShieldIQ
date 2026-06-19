<script lang="ts">
  import { campaigns, currentUserRole } from '$lib/stores';
  import CampaignCard from '$lib/features/campaigns/CampaignCard.svelte';
  import { Plus, Search, Filter, MailOpen } from '@lucide/svelte';
  import { ROLE_PERMISSIONS } from '$lib/utils/permissions';
  import { searchCampaigns } from '$lib/utils/search';

  let searchQuery = $state('');
  let activeTab = $state<'All' | 'Running' | 'Completed' | 'Scheduled' | 'Draft'>('All');

  // Filter campaigns list based on tab and query search
  const filteredCampaigns = $derived.by(() => {
    let list = $campaigns;
    if (activeTab !== 'All') {
      list = list.filter(c => c.status === activeTab);
    }
    return searchCampaigns(list, searchQuery);
  });

  const canCreate = $derived(ROLE_PERMISSIONS[$currentUserRole]?.canEditCampaigns ?? false);
</script>

<div class="space-y-6">
  <!-- Section Title -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-text-primary">Campaign Center</h1>
      <p class="text-xs text-text-muted mt-1">Deploy, monitor, and analyze phishing simulation campaigns across Apex Cyber Corp.</p>
    </div>
    
    <!-- Launch Button gated by permissions -->
    <div>
      {#if canCreate}
        <a
          href="/email-builder"
          class="flex items-center gap-2 px-4 py-2.5 bg-brand-info hover:bg-brand-info/95 text-white rounded-lg text-xs font-bold transition-all-custom cursor-pointer"
        >
          <Plus size={14} />
          <span>Launch Campaign</span>
        </a>
      {:else}
        <button
          disabled
          class="flex items-center gap-2 px-4 py-2.5 bg-border-dark text-text-muted rounded-lg text-xs font-bold cursor-not-allowed opacity-50"
          title="Your role ({$currentUserRole}) does not have permission to create campaigns."
        >
          <Plus size={14} />
          <span>Launch Campaign (Restricted)</span>
        </button>
      {/if}
    </div>
  </div>

  <!-- Search & Tab Filter Layout -->
  <div class="flex flex-col lg:flex-row items-stretch lg:items-center gap-4 bg-surface p-4 border border-border-dark rounded-xl">
    <!-- Tabs -->
    <div class="flex flex-wrap items-center gap-1.5 p-1 bg-background-dark/50 border border-border-dark rounded-lg">
      {#each ['All', 'Running', 'Completed', 'Scheduled', 'Draft'] as tab}
        <button
          onclick={() => activeTab = tab as any}
          class="px-3.5 py-1.5 rounded-md text-xs font-semibold tracking-tight transition-all-custom cursor-pointer
          {activeTab === tab
            ? 'bg-border-dark text-text-primary shadow-sm'
            : 'text-text-secondary hover:text-text-primary'}"
        >
          {tab}
        </button>
      {/each}
    </div>

    <!-- Search Input -->
    <div class="flex-1 relative min-w-[240px]">
      <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted">
        <Search size={14} />
      </span>
      <input
        bind:value={searchQuery}
        type="text"
        placeholder="Filter campaigns by name or status..."
        class="w-full pl-9 pr-4 py-2 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
      />
    </div>
  </div>

  <!-- Campaigns Grid -->
  {#if filteredCampaigns.length === 0}
    <div class="border border-border-dark rounded-xl p-16 text-center bg-card-bg/25">
      <div class="w-10 h-10 rounded-full bg-border-dark/50 flex items-center justify-center mx-auto text-text-muted mb-4">
        <MailOpen size={18} />
      </div>
      <h3 class="text-sm font-bold text-text-primary">No campaigns found</h3>
      <p class="text-xs text-text-muted max-w-xs mx-auto mt-1">There are no simulations matching your current filter criteria or search keyword.</p>
    </div>
  {:else}
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-200">
      {#each filteredCampaigns as campaign (campaign.id)}
        <CampaignCard {campaign} />
      {/each}
    </div>
  {/if}
</div>
