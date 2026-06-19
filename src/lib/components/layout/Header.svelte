<script lang="ts">
  import { Bell, Search, Shield, ChevronDown, Check, UserPlus, Flame, ShieldAlert, GraduationCap, Mail } from '@lucide/svelte';
  import { isSearchOpen, currentUser, organization } from '../../stores';
  import { notifications, unreadCount, markAsRead, markAllAsRead } from '../../stores/notifications';
  import type { Role, NotificationAlert } from '../../types';

  let showNotifications = $state(false);
  let showRoleDropdown = $state(false);

  function toggleSearch() {
    isSearchOpen.set(true);
  }

  function handleRoleChange(newRole: Role) {
    currentUser.update(user => {
      return { ...user, role: newRole };
    });
    showRoleDropdown = false;
  }

  function handleMarkAll() {
    markAllAsRead();
  }

  function getNotificationIcon(type: NotificationAlert['type']) {
    switch (type) {
      case 'campaign_completed':
        return Mail;
      case 'high_risk_employee':
        return ShieldAlert;
      case 'training_overdue':
        return GraduationCap;
      case 'new_user_invited':
        return UserPlus;
      case 'critical_phish_click':
        return Flame;
    }
  }

  function getNotificationColor(type: NotificationAlert['type']) {
    switch (type) {
      case 'campaign_completed':
        return 'text-brand-success bg-brand-success/10 border-brand-success/20';
      case 'high_risk_employee':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      case 'training_overdue':
        return 'text-brand-warning bg-brand-warning/10 border-brand-warning/20';
      case 'new_user_invited':
        return 'text-brand-info bg-brand-info/10 border-brand-info/20';
      case 'critical_phish_click':
        return 'text-brand-danger bg-brand-danger/10 border-brand-danger/20';
    }
  }

  const roles: Role[] = ['Owner', 'Admin', 'SecurityAnalyst', 'Manager', 'Viewer'];
</script>

<header class="h-16 border-b border-border-dark bg-surface flex items-center justify-between px-8 z-40 sticky top-0">
  <!-- Search Trigger Bar -->
  <button
    onclick={toggleSearch}
    class="flex items-center gap-2.5 px-3 py-1.5 w-64 bg-background-dark/70 hover:bg-border-dark/45 border border-border-dark rounded-lg text-left text-text-muted hover:text-text-secondary text-xs transition-all-custom cursor-pointer"
  >
    <Search size={14} />
    <span>Search index (⌘K)</span>
    <span class="ml-auto font-mono text-[9px] bg-border-dark px-1.5 py-0.5 rounded">⌘K</span>
  </button>

  <!-- Right Actions Section -->
  <div class="flex items-center gap-4">
    <!-- Subscription Plan Badge -->
    <span class="text-[10px] font-semibold border border-brand-info/30 text-brand-info bg-brand-info/5 px-2.5 py-1 rounded-full uppercase tracking-wider">
      {$organization.plan} Plan
    </span>

    <!-- RBAC Role Dropdown Switcher -->
    <div class="relative">
      <button
        onclick={() => (showRoleDropdown = !showRoleDropdown)}
        class="flex items-center gap-1.5 px-3 py-1.5 border border-border-dark hover:bg-border-dark/40 rounded-lg text-xs font-semibold text-text-primary transition-colors cursor-pointer"
      >
        <span>Role: <span class="text-brand-info">{$currentUser.role}</span></span>
        <ChevronDown size={12} class="text-text-muted" />
      </button>

      {#if showRoleDropdown}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="absolute right-0 mt-1.5 w-44 bg-elevated border border-border-dark rounded-lg shadow-xl py-1 z-50 animate-in fade-in slide-in-from-top-1 duration-75"
          onclick={(e) => e.stopPropagation()}
        >
          <div class="px-2.5 py-1 text-[9px] font-mono text-text-muted uppercase tracking-wider">
            RBAC Testing Console
          </div>
          {#each roles as r}
            <button
              onclick={() => handleRoleChange(r)}
              class="w-full text-left px-3 py-1.5 text-xs hover:bg-border-dark/60 text-text-secondary hover:text-text-primary flex items-center justify-between transition-colors cursor-pointer"
            >
              <span>{r}</span>
              {#if $currentUser.role === r}
                <Check size={12} class="text-brand-info" />
              {/if}
            </button>
          {/each}
        </div>
      {/if}
    </div>

    <!-- Notification Dropdown -->
    <div class="relative">
      <button
        onclick={() => (showNotifications = !showNotifications)}
        class="p-2 rounded-lg border border-border-dark hover:bg-border-dark/40 text-text-secondary hover:text-text-primary relative transition-colors cursor-pointer"
      >
        <Bell size={16} />
        {#if $unreadCount > 0}
          <span class="absolute top-1 right-1 w-2 h-2 bg-brand-danger rounded-full ring-2 ring-surface"></span>
        {/if}
      </button>

      {#if showNotifications}
        <!-- svelte-ignore a11y_click_events_have_key_events -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="absolute right-0 mt-1.5 w-80 bg-elevated border border-border-dark rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-75"
          onclick={(e) => e.stopPropagation()}
        >
          <!-- Dropdown Header -->
          <div class="p-4 border-b border-border-dark flex items-center justify-between bg-background-dark/30">
            <h4 class="text-xs font-bold text-text-primary">Human Risk Alerts</h4>
            {#if $unreadCount > 0}
              <button
                onclick={handleMarkAll}
                class="text-[10px] text-brand-info hover:underline transition-all cursor-pointer"
              >
                Mark all read
              </button>
            {/if}
          </div>

          <!-- Alert feed list -->
          <div class="max-h-64 overflow-y-auto divide-y divide-border-dark">
            {#if $notifications.length === 0}
              <div class="p-4 text-center text-text-muted text-xs">
                No notifications logged.
              </div>
            {:else}
              {#each $notifications as ntf}
                {@const Icon = getNotificationIcon(ntf.type)}
                <!-- svelte-ignore a11y_click_events_have_key_events -->
                <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
                <div
                  onclick={() => markAsRead(ntf.id)}
                  class="p-3.5 hover:bg-border-dark/25 transition-colors cursor-pointer flex gap-3 {ntf.read ? 'opacity-60' : 'bg-brand-info/[0.02]'}"
                >
                  <div class="shrink-0 mt-0.5">
                    <div class="p-1.5 rounded border {getNotificationColor(ntf.type)}">
                      <Icon size={14} />
                    </div>
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="flex items-center justify-between">
                      <p class="text-[11px] font-bold text-text-primary leading-tight">{ntf.title}</p>
                      {#if !ntf.read}
                        <span class="w-1.5 h-1.5 rounded-full bg-brand-info"></span>
                      {/if}
                    </div>
                    <p class="text-[10px] text-text-secondary leading-normal mt-1">{ntf.message}</p>
                    <p class="text-[9px] text-text-muted mt-1.5">
                      {new Date(ntf.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              {/each}
            {/if}
          </div>

          <!-- View all footer -->
          <div class="px-4 py-2 border-t border-border-dark bg-background-dark/30 text-center">
            <span class="text-[10px] text-text-muted font-medium">SNS Broker Real-time Queue</span>
          </div>
        </div>
      {/if}
    </div>
  </div>
</header>
