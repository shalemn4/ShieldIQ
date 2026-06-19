<script lang="ts">
  import { goto } from '$app/navigation';
  import { currentUser, auditLogs } from '$lib/stores';
  import { Shield, Mail, Lock, ArrowRight, UserCheck } from '@lucide/svelte';
  import type { Role, User } from '$lib/types';

  let email = $state('');
  let password = $state('');
  let loading = $state(false);

  function handleLogin(e: Event) {
    e.preventDefault();
    loading = true;
    
    // Simulate login for arbitrary credentials
    setTimeout(() => {
      currentUser.set({
        id: 'usr-custom',
        organizationId: 'org_apex_cyber_01',
        name: email.split('@')[0].replace('.', ' ').toUpperCase(),
        email: email,
        role: 'Admin',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&auto=format&fit=crop&q=60',
        lastLoginAt: new Date().toISOString()
      });

      // audit log
      auditLogs.update(logs => [{
        id: `log-${Date.now()}`,
        organizationId: 'org_apex_cyber_01',
        action: 'User Invited', // mock audit
        performedBy: email,
        details: `User session logged in via credentials.`,
        ipAddress: '102.164.23.45',
        timestamp: new Date().toISOString()
      }, ...logs]);

      loading = false;
      goto('/');
    }, 800);
  }

  // Quick Login Switcher profiles for testing RBAC
  function quickLogin(roleName: Role, name: string, emailAddr: string, avatarUrl: string) {
    currentUser.set({
      id: `usr-${roleName.toLowerCase()}`,
      organizationId: 'org_apex_cyber_01',
      name,
      email: emailAddr,
      role: roleName,
      avatar: avatarUrl,
      lastLoginAt: new Date().toISOString()
    });

    // audit log
    auditLogs.update(logs => [{
      id: `log-${Date.now()}`,
      organizationId: 'org_apex_cyber_01',
      action: 'Role Changed',
      performedBy: name,
      details: `Active user switched session to role ${roleName}.`,
      ipAddress: '102.164.23.45',
      timestamp: new Date().toISOString()
    }, ...logs]);

    goto('/');
  }
</script>

<svelte:head>
  <title>Login | ShieldIQ Security Platform</title>
</svelte:head>

<div class="min-h-screen bg-background-dark flex flex-col items-center justify-center p-4">
  <div class="w-full max-w-md bg-surface border border-border-dark rounded-xl p-8 space-y-6 shadow-2xl relative overflow-hidden">
    <!-- Brand Header -->
    <div class="text-center space-y-2">
      <div class="w-10 h-10 rounded-xl bg-brand-info/10 text-brand-info flex items-center justify-center mx-auto">
        <Shield size={22} strokeWidth={2.5} />
      </div>
      <h2 class="text-lg font-bold tracking-tight text-text-primary">Sign in to ShieldIQ</h2>
      <p class="text-xs text-text-muted">Enterprise Human Risk & Awareness Platform</p>
    </div>

    <!-- Login Form -->
    <form onsubmit={handleLogin} class="space-y-4 text-xs">
      <div class="space-y-1.5">
        <label for="loginEmail" class="font-semibold text-text-secondary">Corporate Email</label>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"><Mail size={14} /></span>
          <input
            id="loginEmail"
            type="email"
            required
            bind:value={email}
            class="w-full pl-10 pr-3 py-2.5 bg-background-dark border border-border-dark rounded-lg text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
            placeholder="name@corp-apex.com"
          />
        </div>
      </div>

      <div class="space-y-1.5">
        <div class="flex items-center justify-between">
          <label for="loginPass" class="font-semibold text-text-secondary">Password</label>
          <a href="/forgot-password" class="text-[10px] text-brand-info hover:underline transition-all">Forgot password?</a>
        </div>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"><Lock size={14} /></span>
          <input
            id="loginPass"
            type="password"
            required
            bind:value={password}
            class="w-full pl-10 pr-3 py-2.5 bg-background-dark border border-border-dark rounded-lg text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
            placeholder="••••••••"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        class="w-full py-2.5 bg-brand-info hover:bg-brand-info/95 disabled:bg-border-dark text-white rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
      >
        <span>{loading ? 'Authenticating...' : 'Sign In'}</span>
        <ArrowRight size={14} />
      </button>
    </form>

    <!-- Testing Presets Drawer Switcher -->
    <div class="pt-4 border-t border-border-dark space-y-3">
      <div class="text-[10px] font-bold uppercase tracking-wider text-text-muted flex items-center gap-1">
        <UserCheck size={12} class="text-brand-info" />
        <span>Testing Preset Roles</span>
      </div>

      <div class="grid grid-cols-1 gap-2.5">
        <!-- Sarah Owner -->
        <button
          onclick={() => quickLogin(
            'Owner',
            'Sarah Jenkins',
            'sarah.jenkins@corp-apex.com',
            'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=80&auto=format&fit=crop&q=60'
          )}
          class="w-full text-left p-2.5 bg-background-dark hover:bg-border-dark/45 border border-border-dark rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer text-text-secondary hover:text-text-primary"
        >
          <div>
            <p class="font-bold">Sarah Jenkins</p>
            <p class="text-[9px] text-text-muted">Tenant Owner Profile (Full Access)</p>
          </div>
          <span class="text-[9px] font-mono bg-brand-info/10 text-brand-info border border-brand-info/20 px-1.5 py-0.5 rounded font-semibold">Owner</span>
        </button>

        <!-- Michael Analyst -->
        <button
          onclick={() => quickLogin(
            'SecurityAnalyst',
            'Michael Chen',
            'michael.chen@corp-apex.com',
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&auto=format&fit=crop&q=60'
          )}
          class="w-full text-left p-2.5 bg-background-dark hover:bg-border-dark/45 border border-border-dark rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer text-text-secondary hover:text-text-primary"
        >
          <div>
            <p class="font-bold">Michael Chen</p>
            <p class="text-[9px] text-text-muted">Security Analyst (Gated Deletes)</p>
          </div>
          <span class="text-[9px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-1.5 py-0.5 rounded font-semibold">Analyst</span>
        </button>

        <!-- Viewer -->
        <button
          onclick={() => quickLogin(
            'Viewer',
            'Guest Auditor',
            'auditor-guest@thirdparty.com',
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=80&auto=format&fit=crop&q=60'
          )}
          class="w-full text-left p-2.5 bg-background-dark hover:bg-border-dark/45 border border-border-dark rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer text-text-secondary hover:text-text-primary"
        >
          <div>
            <p class="font-bold">Guest Auditor</p>
            <p class="text-[9px] text-text-muted">Viewer (Read-Only access)</p>
          </div>
          <span class="text-[9px] font-mono bg-border-dark text-text-muted border border-border-dark px-1.5 py-0.5 rounded font-semibold">Viewer</span>
        </button>
      </div>
    </div>

    <!-- Sign up redirect link -->
    <div class="text-center text-[10px] text-text-muted pt-2">
      <span>Don't have an account? </span>
      <a href="/register" class="text-brand-info hover:underline">Create an org profile</a>
    </div>
  </div>
</div>
