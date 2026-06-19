<script lang="ts">
  import { showThreatIndicators } from '../../stores';
  import { Info } from '@lucide/svelte';

  let {
    type,
    title,
    description,
    children
  }: {
    type: 'spoof' | 'urgency' | 'link' | 'form' | 'domain';
    title: string;
    description: string;
    children: any;
  } = $props();

  function getColorClass(typeStr: string) {
    switch (typeStr) {
      case 'spoof': return 'border-brand-danger bg-brand-danger/[0.03] text-brand-danger';
      case 'urgency': return 'border-brand-warning bg-brand-warning/[0.03] text-brand-warning';
      case 'link': return 'border-brand-info bg-brand-info/[0.03] text-brand-info';
      case 'form': return 'border-purple-500 bg-purple-500/[0.03] text-purple-400';
      case 'domain': return 'border-orange-500 bg-orange-500/[0.03] text-orange-400';
      default: return 'border-brand-danger';
    }
  }

  function getBadgeLabel(typeStr: string) {
    switch (typeStr) {
      case 'spoof': return 'Spoofed Identity';
      case 'urgency': return 'Urgent Language';
      case 'link': return 'Suspicious Destination';
      case 'form': return 'Credential Harvesting';
      case 'domain': return 'Misspelled/Unknown Domain';
      default: return 'Threat Flag';
    }
  }
</script>

{#if $showThreatIndicators}
  <div class="relative group border-2 border-dashed rounded-lg p-2.5 my-1 transition-all duration-150 {getColorClass(type)}">
    <!-- Active Red Flag Badge -->
    <div class="absolute -top-3 left-3 px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider flex items-center gap-1 shadow-md
      {type === 'spoof' ? 'bg-brand-danger text-white' :
       type === 'urgency' ? 'bg-brand-warning text-black' :
       type === 'link' ? 'bg-brand-info text-white' :
       type === 'form' ? 'bg-purple-500 text-white' :
       'bg-orange-500 text-white'}"
    >
      <Info size={10} />
      <span>{getBadgeLabel(type)}</span>
    </div>

    <!-- Target content -->
    {@render children()}

    <!-- Interactive hover tooltip explanations -->
    <div class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3.5 bg-elevated border border-border-dark text-[10px] text-text-secondary rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none z-50 leading-relaxed text-center font-normal">
      <div class="flex items-center gap-1.5 justify-center mb-1.5">
        <span class="w-1.5 h-1.5 rounded-full
          {type === 'spoof' ? 'bg-brand-danger' :
           type === 'urgency' ? 'bg-brand-warning' :
           type === 'link' ? 'bg-brand-info' :
           type === 'form' ? 'bg-purple-500' :
           'bg-orange-500'}"
        ></span>
        <span class="font-extrabold text-text-primary uppercase tracking-wider text-[9px]">{getBadgeLabel(type)}</span>
      </div>
      <h5 class="font-bold text-text-primary text-[11px] mb-1">{title}</h5>
      <p class="text-text-muted leading-normal">{description}</p>
    </div>
  </div>
{:else}
  {@render children()}
{/if}
