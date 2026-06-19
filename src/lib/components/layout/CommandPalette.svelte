<script lang="ts">
  import { onMount } from 'svelte';
  import { Search, Mail, Users, FileText, ShieldAlert } from '@lucide/svelte';
  import { campaigns, employees, templates, auditLogs, isSearchOpen } from '../../stores';
  import { searchGlobal, type GlobalSearchResult } from '../../utils/search';

  let query = $state('');
  let results = $state<GlobalSearchResult[]>([]);
  let inputElement = $state<HTMLInputElement | null>(null);

  // Trigger search whenever query shifts
  $effect(() => {
    if (query.trim().length >= 1) {
      results = searchGlobal({
        campaigns: $campaigns,
        employees: $employees,
        templates: $templates,
        auditLogs: $auditLogs,
        query
      });
    } else {
      results = [];
    }
  });

  // Focus input on open
  $effect(() => {
    if ($isSearchOpen) {
      query = '';
      setTimeout(() => {
        inputElement?.focus();
      }, 50);
    }
  });

  function close() {
    isSearchOpen.set(false);
  }

  function handleKeyDown(e: KeyboardEvent) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
      e.preventDefault();
      isSearchOpen.update(open => !open);
    }
    if (e.key === 'Escape' && $isSearchOpen) {
      close();
    }
  }

  onMount(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });
</script>

{#if $isSearchOpen}
  <!-- Overlay Backdrop -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="fixed inset-0 bg-[#000000]/70 backdrop-blur-sm z-50 flex items-start justify-center pt-24"
    onclick={close}
    role="dialog"
    aria-modal="true"
  >
    <!-- Modal Dialog -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="w-full max-w-xl bg-elevated border border-border-dark rounded-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-100"
      onclick={(e) => e.stopPropagation()}
    >
      <!-- Search Input Container -->
      <div class="flex items-center px-4 border-b border-border-dark">
        <Search class="text-text-muted mr-3" size={18} />
        <input
          bind:this={inputElement}
          bind:value={query}
          type="text"
          placeholder="Search campaigns, employees, templates, activity logs..."
          class="w-full py-4 bg-transparent border-0 text-text-primary placeholder-text-muted focus:ring-0 focus:outline-hidden text-sm"
        />
        <span class="text-[10px] text-text-muted font-mono bg-border-dark px-1.5 py-0.5 rounded ml-2">ESC</span>
      </div>

      <!-- Results Area -->
      <div class="max-h-96 overflow-y-auto p-2">
        {#if query.trim().length === 0}
          <div class="px-4 py-8 text-center text-text-muted text-xs">
            Type something to search the ShieldIQ OpenSearch index...
          </div>
        {:else if results.length === 0}
          <div class="px-4 py-8 text-center text-text-muted text-xs">
            No results match your search query.
          </div>
        {:else}
          <div class="space-y-1">
            {#each results as res}
              <a
                href={res.url}
                onclick={close}
                class="flex items-start gap-3 p-3 rounded-lg hover:bg-border-dark/65 transition-colors group"
              >
                <div class="p-2 rounded bg-background-dark text-text-muted group-hover:text-text-primary transition-colors mt-0.5">
                  {#if res.type === 'campaign'}
                    <Mail size={16} />
                  {:else if res.type === 'employee'}
                    <Users size={16} />
                  {:else if res.type === 'template'}
                    <FileText size={16} />
                  {:else}
                    <ShieldAlert size={16} />
                  {/if}
                </div>
                <div class="flex-1 min-w-0">
                  <h4 class="text-xs font-semibold text-text-primary truncate">{res.title}</h4>
                  <p class="text-[10px] text-text-muted truncate mt-0.5">{res.subtitle}</p>
                </div>
              </a>
            {/each}
          </div>
        {/if}
      </div>

      <!-- Footer Info -->
      <div class="px-4 py-2 bg-background-dark/50 border-t border-border-dark flex items-center justify-between text-[10px] text-text-muted">
        <span>OpenSearch Realtime Indexed</span>
        <span>Use <span class="font-mono">↑↓</span> to navigate • Enter to select</span>
      </div>
    </div>
  </div>
{/if}
