<script lang="ts">
  import { page } from '$app/stores';
  import {
    LayoutDashboard,
    Mail,
    Users,
    GraduationCap,
    Brain,
    ShieldAlert,
    Settings,
    Shield
  } from '@lucide/svelte';
  import { currentUser } from '../../stores';

  let currentPath = $state('');

  // Svelte 5 reactive check for page path
  $effect(() => {
    currentPath = $page.url.pathname;
  });

  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Campaign Center', path: '/campaigns', icon: Mail },
    { name: 'Employee Risk', path: '/employees', icon: Users },
    { name: 'Training Modules', path: '/training', icon: GraduationCap },
    { name: 'Security Insights', path: '/insights', icon: Brain },
    { name: 'Audit Center', path: '/audit', icon: ShieldAlert },
    { name: 'Org Settings', path: '/settings', icon: Settings }
  ];
</script>

<aside class="w-64 border-r border-border-dark bg-surface flex flex-col h-screen sticky top-0 shrink-0 select-none">
  <!-- Brand Header -->
  <div class="h-16 border-b border-border-dark flex items-center px-6 gap-2.5">
    <div class="p-1.5 rounded-lg bg-brand-info/10 text-brand-info">
      <Shield size={20} strokeWidth={2.5} />
    </div>
    <div class="flex flex-col">
      <span class="font-bold text-text-primary text-sm tracking-tight">ShieldIQ</span>
      <span class="text-[10px] text-text-muted font-medium uppercase tracking-wider">Risk Intelligence</span>
    </div>
    <span class="ml-auto text-[10px] font-mono bg-border-dark px-1.5 py-0.5 rounded text-text-secondary">v1.0</span>
  </div>

  <!-- Navigation Links -->
  <nav class="flex-1 px-3 py-4 space-y-1">
    {#each menuItems as item}
      {@const isActive = currentPath === item.path || (item.path !== '/' && currentPath.startsWith(item.path))}
      <a
        href={item.path}
        class="flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all-custom group
        {isActive
          ? 'bg-border-dark text-text-primary'
          : 'text-text-secondary hover:text-text-primary hover:bg-border-dark/30'}"
      >
        <item.icon
          size={18}
          class="transition-all-custom {isActive ? 'text-brand-info' : 'text-text-muted group-hover:text-text-secondary'}"
        />
        <span>{item.name}</span>
      </a>
    {/each}
  </nav>

  <!-- User Profile Info Footer -->
  <div class="p-4 border-t border-border-dark bg-background-dark/35">
    <div class="flex items-center gap-3">
      <img
        src={$currentUser.avatar}
        alt={$currentUser.name}
        class="w-9 h-9 rounded-full object-cover border border-border-dark"
      />
      <div class="flex-1 min-w-0">
        <p class="text-xs font-semibold text-text-primary truncate">{$currentUser.name}</p>
        <p class="text-[10px] text-text-muted truncate">{$currentUser.email}</p>
      </div>
    </div>
    <div class="mt-2.5 flex items-center justify-between">
      <div class="flex items-center gap-1.5">
        <span class="text-[10px] uppercase font-mono px-2 py-0.5 bg-brand-info/10 text-brand-info border border-brand-info/20 rounded-md">
          {$currentUser.role}
        </span>
      </div>
      <a href="/login" class="text-[10px] text-text-muted hover:text-brand-danger transition-colors">
        Logout
      </a>
    </div>
  </div>
</aside>
