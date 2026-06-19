<script lang="ts">
  import type { EmailBlock, EmailBlockType } from '../../types';
  import { Plus, Trash2, AlignLeft, Layers, Palette, Eye } from '@lucide/svelte';

  let {
    selectedBlock,
    onUpdateBlock,
    onDeleteBlock,
    onAddBlock
  }: {
    selectedBlock: EmailBlock | null;
    onUpdateBlock: (updated: EmailBlock) => void;
    onDeleteBlock: (id: string) => void;
    onAddBlock: (type: EmailBlockType) => void;
  } = $props();

  const blockTypes: EmailBlockType[] = ['header', 'text', 'button', 'image', 'divider', 'footer'];

  function handleContentChange(e: Event) {
    if (!selectedBlock) return;
    const target = e.target as HTMLTextAreaElement;
    onUpdateBlock({
      ...selectedBlock,
      content: target.value
    });
  }

  function handleStyleChange(key: string, value: string) {
    if (!selectedBlock) return;
    const style = selectedBlock.style ? { ...selectedBlock.style } : {};
    style[key] = value;
    onUpdateBlock({
      ...selectedBlock,
      style
    });
  }
</script>

<div class="w-80 bg-surface border-l border-border-dark flex flex-col h-full shrink-0 space-y-6 p-5 overflow-y-auto select-none">
  <!-- Section Title -->
  <div>
    <h3 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
      <Layers size={14} class="text-brand-info" />
      <span>Block Elements</span>
    </h3>
    <p class="text-[10px] text-text-muted mt-1">Insert template structures or edit the properties of selected nodes.</p>
  </div>

  <!-- Toolbox: Add New Blocks -->
  <div class="space-y-2.5">
    <h4 class="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Insert Blocks</h4>
    <div class="grid grid-cols-2 gap-2">
      {#each blockTypes as type}
        <button
          onclick={() => onAddBlock(type)}
          class="flex items-center gap-1.5 p-2 border border-border-dark hover:bg-border-dark/65 hover:border-text-secondary rounded-lg text-left text-xs text-text-secondary hover:text-text-primary transition-all cursor-pointer capitalize font-semibold"
        >
          <Plus size={12} class="text-brand-info" />
          <span>{type}</span>
        </button>
      {/each}
    </div>
  </div>

  <!-- Property Inspector: Edit Selected Block -->
  <div class="space-y-4 pt-4 border-t border-border-dark flex-1">
    <h4 class="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Properties Panel</h4>

    {#if selectedBlock}
      <div class="space-y-4">
        <!-- Block Type indicator -->
        <div class="flex items-center justify-between">
          <span class="text-xs font-semibold text-text-primary">
            Active: <span class="capitalize text-brand-info">{selectedBlock.type} Block</span>
          </span>
          <button
            onclick={() => onDeleteBlock(selectedBlock!.id)}
            class="p-1 text-text-muted hover:text-brand-danger transition-colors cursor-pointer"
            title="Delete this block"
          >
            <Trash2 size={14} />
          </button>
        </div>

        <!-- Content Area -->
        {#if selectedBlock.type !== 'divider'}
          <div class="space-y-1.5">
            <label for="blockContent" class="text-[10px] font-medium text-text-muted">Content Text / Url</label>
            <textarea
              id="blockContent"
              value={selectedBlock.content}
              oninput={handleContentChange}
              rows={4}
              class="w-full p-2.5 bg-background-dark/60 border border-border-dark rounded-lg text-xs text-text-primary focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
              placeholder="Enter text contents here..."
            ></textarea>
          </div>
        {/if}

        <!-- Button style overrides -->
        {#if selectedBlock.type === 'button'}
          <div class="space-y-3.5 pt-3 border-t border-border-dark/60">
            <h5 class="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
              <Palette size={10} />
              <span>Button Styles</span>
            </h5>
            
            <!-- Button Background Color -->
            <div class="space-y-1.5">
              <label for="btnBg" class="text-[10px] font-medium text-text-muted">Button Color</label>
              <div class="flex items-center gap-2">
                <input
                  id="btnBg"
                  type="color"
                  value={selectedBlock.style?.backgroundColor || '#3B82F6'}
                  oninput={(e) => handleStyleChange('backgroundColor', (e.target as HTMLInputElement).value)}
                  class="w-8 h-8 rounded border border-border-dark cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={selectedBlock.style?.backgroundColor || '#3B82F6'}
                  oninput={(e) => handleStyleChange('backgroundColor', (e.target as HTMLInputElement).value)}
                  class="flex-1 p-1 bg-background-dark/60 border border-border-dark rounded text-xs font-mono text-text-primary focus:outline-hidden"
                />
              </div>
            </div>

            <!-- Button Text Color -->
            <div class="space-y-1.5">
              <label for="btnText" class="text-[10px] font-medium text-text-muted">Text Color</label>
              <div class="flex items-center gap-2">
                <input
                  id="btnText"
                  type="color"
                  value={selectedBlock.style?.color || '#FFFFFF'}
                  oninput={(e) => handleStyleChange('color', (e.target as HTMLInputElement).value)}
                  class="w-8 h-8 rounded border border-border-dark cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={selectedBlock.style?.color || '#FFFFFF'}
                  oninput={(e) => handleStyleChange('color', (e.target as HTMLInputElement).value)}
                  class="flex-1 p-1 bg-background-dark/60 border border-border-dark rounded text-xs font-mono text-text-primary focus:outline-hidden"
                />
              </div>
            </div>
          </div>
        {/if}
      </div>
    {:else}
      <div class="border border-dashed border-border-dark rounded-xl p-8 text-center bg-background-dark/20 text-text-muted text-xs">
        <AlignLeft size={16} class="mx-auto mb-2 opacity-50" />
        Click a block in the template preview to inspect and modify its parameters.
      </div>
    {/if}
  </div>
</div>
