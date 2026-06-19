<script lang="ts">
  import { auditLogs } from '$lib/stores';
  import { searchAuditLogs } from '$lib/utils/search';
  import { Search, ShieldAlert, Calendar, User, Eye, ArrowUpRight } from '@lucide/svelte';

  let searchQuery = $state('');
  let filterCategory = $state<'All' | 'Campaign' | 'Security' | 'Training'>('All');

  // Categorize log items into visual groups
  const categorizedLogs = $derived.by(() => {
    let list = $auditLogs;
    
    if (filterCategory === 'Campaign') {
      list = list.filter(l => l.action.startsWith('Campaign') || l.action.startsWith('Template'));
    } else if (filterCategory === 'Security') {
      list = list.filter(l => l.action === 'Critical Click' || l.action === 'Role Changed' || l.action === 'Config Updated');
    } else if (filterCategory === 'Training') {
      list = list.filter(l => l.action === 'Training Completed');
    }

    return searchAuditLogs(list, searchQuery);
  });

  function getActionBadgeStyle(action: string) {
    switch (action) {
      case 'Campaign Created':
      case 'Template Published':
        return 'text-brand-info bg-brand-info/10 border-brand-info/20';
      case 'Campaign Updated':
      case 'Config Updated':
        return 'text-brand-warning bg-brand-warning/10 border-brand-warning/20';
      case 'Critical Click':
        return 'text-brand-danger bg-brand-danger/10 border-brand-danger/20';
      case 'Training Completed':
        return 'text-brand-success bg-brand-success/10 border-brand-success/20';
      case 'Role Changed':
      case 'User Invited':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      default:
        return 'text-text-muted bg-border-dark border-border-dark';
    }
  }
</script>

<div class="space-y-6">
  <!-- Section Title -->
  <div>
    <h1 class="text-2xl font-bold tracking-tight text-text-primary">Enterprise Audit Center</h1>
    <p class="text-xs text-text-muted mt-1">Immutable security activity audit trails for regulatory compliance (SOC2, ISO 27001).</p>
  </div>

  <!-- Search & Category Filters row -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface p-4 border border-border-dark rounded-xl">
    <div class="flex flex-wrap items-center gap-3">
      <!-- Search Input -->
      <div class="relative w-64">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
          <Search size={12} />
        </span>
        <input
          bind:value={searchQuery}
          type="text"
          placeholder="Search action details or IP address..."
          class="w-full pl-8 pr-3 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
        />
      </div>

      <!-- Categories tabs -->
      <div class="flex items-center gap-1 bg-background-dark/30 border border-border-dark rounded-lg p-0.5">
        {#each ['All', 'Campaign', 'Security', 'Training'] as category}
          <button
            onclick={() => filterCategory = category as any}
            class="px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer
            {filterCategory === category
              ? 'bg-border-dark text-text-primary'
              : 'text-text-secondary hover:text-text-primary'}"
          >
            {category}
          </button>
        {/each}
      </div>
    </div>

    <!-- total rows count -->
    <span class="text-[10px] text-text-muted font-mono">{categorizedLogs.length} audit indexes logged</span>
  </div>

  <!-- Immutable Activity Logs List Table -->
  <div class="bg-surface border border-border-dark rounded-xl overflow-hidden shadow-sm">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs border-collapse">
        <thead>
          <tr class="border-b border-border-dark text-text-muted font-medium bg-background-dark/20">
            <th class="p-4 w-48">Activity Event</th>
            <th class="p-4 w-44">Performed By</th>
            <th class="p-4">Details Summary</th>
            <th class="p-4 w-32">IP Address</th>
            <th class="p-4 w-40 text-right">Timestamp</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border-dark/65 font-sans">
          {#if categorizedLogs.length === 0}
            <tr>
              <td colspan="5" class="p-8 text-center text-text-muted text-xs">No activity logs match your filter criteria.</td>
            </tr>
          {:else}
            {#each categorizedLogs as log (log.id)}
              <tr class="hover:bg-border-dark/15 transition-colors">
                <!-- Action badge -->
                <td class="p-4">
                  <span class="inline-block text-[9px] font-mono px-2 py-0.5 border rounded-md uppercase font-semibold {getActionBadgeStyle(log.action)}">
                    {log.action}
                  </span>
                </td>
                
                <!-- Performed by -->
                <td class="p-4 text-text-primary font-bold">
                  <div class="flex items-center gap-1.5">
                    <User size={12} class="text-text-muted" />
                    <span>{log.performedBy}</span>
                  </div>
                </td>

                <!-- Details -->
                <td class="p-4 text-text-secondary leading-normal">{log.details}</td>

                <!-- IP Address -->
                <td class="p-4 font-mono text-text-muted">{log.ipAddress}</td>

                <!-- Time -->
                <td class="p-4 text-right text-text-muted font-mono">
                  {new Date(log.timestamp).toLocaleDateString()} {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </td>
              </tr>
            {/each}
          {/if}
        </tbody>
      </table>
    </div>

    <!-- SOC2 Compliance Badge Footer -->
    <div class="px-5 py-3 border-t border-border-dark bg-background-dark/10 flex items-center justify-between text-[10px] text-text-muted select-none">
      <div class="flex items-center gap-1.5">
        <ShieldAlert size={12} class="text-brand-success" />
        <span>Cryptographically Sealed logs (Write Once, Read Many)</span>
      </div>
      <a href="https://posthog.com/docs" target="_blank" class="flex items-center gap-0.5 hover:text-text-secondary transition-colors">
        <span>API Docs</span>
        <ArrowUpRight size={10} />
      </a>
    </div>
  </div>
</div>
