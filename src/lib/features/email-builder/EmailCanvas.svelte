<script lang="ts">
  import type { EmailTemplate, EmailBlock } from '../../types';
  import RedFlagOverlay from './RedFlagOverlay.svelte';

  let {
    template,
    selectedBlockId,
    onSelectBlock
  }: {
    template: EmailTemplate;
    selectedBlockId: string | null;
    onSelectBlock: (id: string) => void;
  } = $props();

  // Helper to determine if a block has specific phishing elements to overlay
  function getThreatConfig(block: EmailBlock) {
    const text = block.content.toLowerCase();
    
    if (block.type === 'button' && (text.includes('mfa') || text.includes('calculator') || text.includes('verify'))) {
      return {
        type: 'form' as const,
        title: 'Credential Harvesting Link',
        description: 'This button leads to a simulated login replica designed to hijack corporate active directory passwords.'
      };
    }
    
    if (block.type === 'text') {
      if (text.includes(' locking') || text.includes('unusual login') || text.includes('24 hours')) {
        return {
          type: 'urgency' as const,
          title: 'Artificial Time Pressure',
          description: 'Cybercriminals create urgency (e.g. "account locked in 24 hours") to panic users into acting without thinking.'
        };
      }
      if (text.includes('confidential') || text.includes('revised performance')) {
        return {
          type: 'urgency' as const,
          title: 'Financial Curiosity Bait',
          description: 'Enticing employees with financial changes (bonuses, audits) is a common tactic to lure security clicks.'
        };
      }
    }

    return null;
  }
</script>

<div class="bg-surface border border-border-dark rounded-xl overflow-hidden flex flex-col flex-1 shadow-inner min-h-[500px]">
  <!-- Browser/Mail Mockup Top Header -->
  <div class="px-5 py-3 border-b border-border-dark bg-background-dark/30 flex items-center gap-1.5 shrink-0 select-none">
    <div class="flex gap-1.5 mr-4">
      <span class="w-2.5 h-2.5 rounded-full bg-brand-danger/30"></span>
      <span class="w-2.5 h-2.5 rounded-full bg-brand-warning/30"></span>
      <span class="w-2.5 h-2.5 rounded-full bg-brand-success/30"></span>
    </div>
    <div class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Apex Sandbox Simulator</div>
  </div>

  <!-- Mail headers panel -->
  <div class="p-4 border-b border-border-dark bg-elevated/25 space-y-2 text-xs">
    <div class="flex items-start gap-1">
      <span class="text-text-muted font-semibold w-14 shrink-0">From:</span>
      <div class="flex-1 text-text-secondary min-w-0">
        <RedFlagOverlay
          type="spoof"
          title="Spoofed Header Address"
          description="The sender display name says 'IT Security' but the email domain 'corp-apex-portal.com' mismatches your real 'corp-apex.com' workspace."
        >
          <span class="font-bold text-text-primary">{template.senderName}</span>
          <span class="text-text-muted ml-1">&lt;{template.senderEmail}&gt;</span>
        </RedFlagOverlay>
      </div>
    </div>
    
    <div class="flex items-start gap-1">
      <span class="text-text-muted font-semibold w-14 shrink-0">Subject:</span>
      <div class="flex-1 text-text-primary font-medium min-w-0">
        <RedFlagOverlay
          type="urgency"
          title="Urgent Subject Context"
          description="Using keywords like 'Action required', 'Urgent' or 'Announcement' causes immediate panic or focus, increasing Click Rates."
        >
          <span>{template.subject}</span>
        </RedFlagOverlay>
      </div>
    </div>
  </div>

  <!-- Email Canvas Blocks rendering area -->
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="p-6 flex-1 overflow-y-auto bg-[#FFFFFF] text-[#1F2937] space-y-4">
    {#each template.blocks as block}
      {@const isSelected = selectedBlockId === block.id}
      {@const threat = getThreatConfig(block)}

      <div
        onclick={() => onSelectBlock(block.id)}
        class="relative border border-dashed rounded-lg p-2 transition-all duration-150 group cursor-pointer
        {isSelected
          ? 'border-brand-info bg-brand-info/[0.03] ring-1 ring-brand-info'
          : 'border-transparent hover:border-gray-300'}"
      >
        <!-- Selection handles visual marker -->
        {#if isSelected}
          <span class="absolute -top-2 right-2 px-1.5 py-0.5 rounded bg-brand-info text-white text-[8px] font-bold uppercase tracking-wider select-none">
            Active Block
          </span>
        {/if}

        <!-- Render block types -->
        {#if threat}
          <RedFlagOverlay type={threat.type} title={threat.title} description={threat.description}>
            {#if block.type === 'header'}
              <div class="text-center font-extrabold text-sm border-b border-gray-200 pb-2 text-gray-900 tracking-wider">
                {block.content || 'ENTER HEADER TEXT'}
              </div>
            {:else if block.type === 'text'}
              <p class="text-xs text-gray-700 leading-relaxed font-sans">{block.content || 'Enter paragraph contents here...'}</p>
            {:else if block.type === 'button'}
              <div class="text-center my-1.5">
                <button
                  class="px-5 py-2.5 rounded font-extrabold text-xs shadow-xs"
                  style="background-color: {block.style?.backgroundColor || '#3B82F6'}; color: {block.style?.color || '#FFFFFF'}"
                >
                  {block.content || 'Click Link'}
                </button>
              </div>
            {/if}
          </RedFlagOverlay>
        {:else}
          {#if block.type === 'header'}
            <div class="text-center font-extrabold text-sm border-b border-gray-200 pb-2 text-gray-900 tracking-wider">
              {block.content || 'ENTER HEADER TEXT'}
            </div>
          {:else if block.type === 'text'}
            <p class="text-xs text-gray-700 leading-relaxed font-sans">{block.content || 'Enter paragraph contents here...'}</p>
          {:else if block.type === 'button'}
            <div class="text-center my-1.5">
              <button
                class="px-5 py-2.5 rounded font-extrabold text-xs shadow-xs"
                style="background-color: {block.style?.backgroundColor || '#3B82F6'}; color: {block.style?.color || '#FFFFFF'}"
              >
                {block.content || 'Click Link'}
              </button>
            </div>
          {:else if block.type === 'image'}
            <div class="text-center py-2">
              <img
                src={block.content || 'https://images.unsplash.com/photo-1496096265110-f83ad7f96608?w=300&auto=format&fit=crop&q=60'}
                alt="Template placeholder"
                class="mx-auto max-h-32 object-contain border border-gray-200 rounded"
              />
            </div>
          {:else if block.type === 'divider'}
            <hr class="border-gray-200 my-2" />
          {:else if block.type === 'footer'}
            <div class="text-[9px] text-gray-400 text-center pt-2 mt-4 border-t border-gray-100 font-sans">
              {block.content || 'Apex Operations System'}
            </div>
          {/if}
        {/if}
      </div>
    {/each}
  </div>
</div>
