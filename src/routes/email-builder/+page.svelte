<script lang="ts">
  import { page } from '$app/stores';
  import { templates, showThreatIndicators, currentUserRole, currentUser, auditLogs, organization } from '$lib/stores';
  import { ROLE_PERMISSIONS } from '$lib/utils/permissions';
  import EmailCanvas from '$lib/features/email-builder/EmailCanvas.svelte';
  import BlockEditor from '$lib/features/email-builder/BlockEditor.svelte';
  import { ArrowLeft, Save, Eye, EyeOff, Layout, FileText, Info } from '@lucide/svelte';
  import type { EmailTemplate, EmailBlock, EmailBlockType } from '$lib/types';

  // Load target template or initialize a default mock draft template
  const queryId = $derived($page.url.searchParams.get('id') || '');

  let currentTemplate = $state<EmailTemplate>({
    id: 'tpl-draft',
    organizationId: $organization.id,
    name: 'MFA Security Failure Drill',
    subject: 'Action Required: Reset your Multi-Factor Authentication token',
    senderName: 'Apex Security Incident Team',
    senderEmail: 'security-verification@corp-apex-portal.com',
    isPublished: true,
    createdAt: new Date().toISOString(),
    blocks: [
      { id: 'b1', type: 'header', content: 'APEX NETWORKS INCIDENT ALERT' },
      { id: 'b2', type: 'text', content: 'We flagged a login request to your profile from an unrecognized IP address. To prevent account locking, please confirm your active MFA token.' },
      { id: 'b3', type: 'button', content: 'Re-authenticate MFA Token', style: { backgroundColor: '#EF4444', color: '#FFFFFF' } },
      { id: 'b4', type: 'text', content: 'Unconfirmed profiles will automatically lock within 24 hours in compliance with Apex Corp Security Standards.' },
      { id: 'b5', type: 'footer', content: 'Apex Security Operations Center • 2026' }
    ]
  });

  // Pull existing template if ID parameter matches
  $effect(() => {
    if (queryId) {
      const match = $templates.find(t => t.id === queryId);
      if (match) {
        currentTemplate = JSON.parse(JSON.stringify(match)); // deep copy
      }
    }
  });

  let selectedBlockId = $state<string | null>(null);
  const selectedBlock = $derived(
    currentTemplate.blocks.find(b => b.id === selectedBlockId) || null
  );

  const canEdit = $derived(ROLE_PERMISSIONS[$currentUserRole]?.canManageTemplates ?? false);

  function handleSelectBlock(id: string) {
    if (!canEdit) return;
    selectedBlockId = id;
  }

  function handleUpdateBlock(updatedBlock: EmailBlock) {
    currentTemplate.blocks = currentTemplate.blocks.map(b => 
      b.id === updatedBlock.id ? updatedBlock : b
    );
  }

  function handleDeleteBlock(id: string) {
    currentTemplate.blocks = currentTemplate.blocks.filter(b => b.id !== id);
    if (selectedBlockId === id) selectedBlockId = null;
  }

  function handleAddBlock(type: EmailBlockType) {
    const newBlock: EmailBlock = {
      id: `b-custom-${Date.now()}`,
      type,
      content: type === 'divider' ? '' : `New ${type} block. Double click or select to edit.`,
      style: type === 'button' ? { backgroundColor: '#3B82F6', color: '#FFFFFF' } : undefined
    };
    currentTemplate.blocks = [...currentTemplate.blocks, newBlock];
    selectedBlockId = newBlock.id;
  }

  function handleSave() {
    if (!canEdit) return;

    // Push/Update in the store list
    templates.update(list => {
      const exists = list.some(t => t.id === currentTemplate.id);
      if (exists) {
        return list.map(t => t.id === currentTemplate.id ? currentTemplate : t);
      } else {
        return [...list, currentTemplate];
      }
    });

    // Write to audit log
    auditLogs.update(logs => [{
      id: `log-${Date.now()}`,
      organizationId: $organization.id,
      action: 'Template Published',
      performedBy: $currentUser.name,
      details: `Email template "${currentTemplate.name}" created/updated successfully.`,
      ipAddress: '102.164.23.45',
      timestamp: new Date().toISOString()
    }, ...logs]);

    alert('Security Template saved and published to phishing simulator registry!');
  }
</script>

<div class="space-y-6 flex flex-col h-full">
  <!-- Top Navigation & Global Toggle Actions -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
    <div class="flex items-center gap-3">
      <a href="/campaigns" class="p-2 border border-border-dark bg-surface hover:bg-border-dark/60 rounded-lg text-text-muted hover:text-text-primary transition-all">
        <ArrowLeft size={14} />
      </a>
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-text-primary">Visual Phishing Template Builder</h1>
        <p class="text-xs text-text-muted mt-1">Design simulated social engineering vectors to test employee awareness capabilities.</p>
      </div>
    </div>

    <!-- Toggle indicators & Save trigger -->
    <div class="flex flex-wrap items-center gap-3">
      <!-- Show Threat Indicators Toggle -->
      <button
        onclick={() => showThreatIndicators.update(v => !v)}
        class="flex items-center gap-2 px-3 py-2 border rounded-lg text-xs font-semibold transition-all-custom cursor-pointer
        {$showThreatIndicators
          ? 'bg-brand-danger/10 border-brand-danger/40 text-brand-danger'
          : 'border-border-dark bg-surface hover:bg-border-dark/40 text-text-secondary hover:text-text-primary'}"
      >
        {#if $showThreatIndicators}
          <EyeOff size={14} />
          <span>Hide Threat Indicators</span>
        {:else}
          <Eye size={14} />
          <span>Show Threat Indicators</span>
        {/if}
      </button>

      {#if canEdit}
        <button
          onclick={handleSave}
          class="flex items-center gap-2 px-4 py-2 bg-brand-info hover:bg-brand-info/95 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
        >
          <Save size={14} />
          <span>Save & Publish</span>
        </button>
      {:else}
        <button
          disabled
          class="flex items-center gap-2 px-4 py-2 bg-border-dark text-text-muted border border-border-dark rounded-lg text-xs font-bold cursor-not-allowed opacity-50"
          title="Your role ({$currentUserRole}) does not have permission to manage email templates."
        >
          <Save size={14} />
          <span>Save & Publish (Restricted)</span>
        </button>
      {/if}
    </div>
  </div>

  {#if !canEdit}
    <!-- Gated Analyst Warning alert -->
    <div class="bg-brand-warning/10 border border-brand-warning/20 rounded-xl p-4 flex gap-3 text-xs text-brand-warning shrink-0 select-none animate-in fade-in duration-100">
      <Info size={18} class="shrink-0 mt-0.5" />
      <div>
        <h5 class="font-bold">Viewer Read-Only Active Mode</h5>
        <p class="mt-1 opacity-90 leading-relaxed">
          Your current platform testing role is **{$currentUserRole}**. Viewers and Managers cannot modify layouts, edit content blocks, or save new simulation templates. Modify your active role in the header console to Admin or Owner to restore design tools.
        </p>
      </div>
    </div>
  {/if}

  <!-- Header inputs panel -->
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 bg-surface p-4 border border-border-dark rounded-xl shrink-0">
    <div class="space-y-1">
      <label for="tplName" class="text-[10px] font-bold uppercase tracking-wider text-text-muted">Template Name</label>
      <input
        id="tplName"
        type="text"
        disabled={!canEdit}
        bind:value={currentTemplate.name}
        class="w-full px-3 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden disabled:opacity-50"
        placeholder="Name your template..."
      />
    </div>

    <div class="space-y-1">
      <label for="tplSubj" class="text-[10px] font-bold uppercase tracking-wider text-text-muted">Email Subject Line</label>
      <input
        id="tplSubj"
        type="text"
        disabled={!canEdit}
        bind:value={currentTemplate.subject}
        class="w-full px-3 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden disabled:opacity-50"
        placeholder="Subject line..."
      />
    </div>

    <div class="space-y-1">
      <label for="tplSenderName" class="text-[10px] font-bold uppercase tracking-wider text-text-muted">Sender Display Name</label>
      <input
        id="tplSenderName"
        type="text"
        disabled={!canEdit}
        bind:value={currentTemplate.senderName}
        class="w-full px-3 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden disabled:opacity-50"
        placeholder="From Name..."
      />
    </div>

    <div class="space-y-1">
      <label for="tplSenderEmail" class="text-[10px] font-bold uppercase tracking-wider text-text-muted">Sender Spoof Email</label>
      <input
        id="tplSenderEmail"
        type="text"
        disabled={!canEdit}
        bind:value={currentTemplate.senderEmail}
        class="w-full px-3 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden disabled:opacity-50"
        placeholder="From Email..."
      />
    </div>
  </div>

  <!-- Primary Builder Sandbox: Canvas and Parameter Editor sidebars -->
  <div class="flex-1 flex items-stretch gap-6 overflow-hidden min-h-[500px]">
    <!-- Canvas Mockup (Left/Center) -->
    <EmailCanvas
      template={currentTemplate}
      selectedBlockId={selectedBlockId}
      onSelectBlock={handleSelectBlock}
    />

    <!-- Parameters Inspector (Right) -->
    {#if canEdit}
      <BlockEditor
        {selectedBlock}
        onUpdateBlock={handleUpdateBlock}
        onDeleteBlock={handleDeleteBlock}
        onAddBlock={handleAddBlock}
      />
    {/if}
  </div>
</div>
