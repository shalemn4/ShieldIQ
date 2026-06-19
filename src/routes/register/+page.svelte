<script lang="ts">
  import { Shield, Mail, Lock, Building, ArrowRight } from '@lucide/svelte';
  let company = $state('');
  let email = $state('');
  let password = $state('');

  function handleRegister(e: Event) {
    e.preventDefault();
    alert('Tenant registration mock succeeded. Redirecting to login...');
    window.location.href = '/login';
  }
</script>

<svelte:head>
  <title>Register | ShieldIQ Platform</title>
</svelte:head>

<div class="min-h-screen bg-background-dark flex flex-col items-center justify-center p-4">
  <div class="w-full max-w-md bg-surface border border-border-dark rounded-xl p-8 space-y-6 shadow-2xl relative overflow-hidden">
    <!-- Header -->
    <div class="text-center space-y-2">
      <div class="w-10 h-10 rounded-xl bg-brand-info/10 text-brand-info flex items-center justify-center mx-auto">
        <Shield size={22} strokeWidth={2.5} />
      </div>
      <h2 class="text-lg font-bold tracking-tight text-text-primary">Create tenant profile</h2>
      <p class="text-xs text-text-muted">Register Apex corporate node to launch phishing drills.</p>
    </div>

    <!-- Register Form -->
    <form onsubmit={handleRegister} class="space-y-4 text-xs">
      <div class="space-y-1.5">
        <label for="regCompany" class="font-semibold text-text-secondary">Company Name</label>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"><Building size={14} /></span>
          <input
            id="regCompany"
            type="text"
            required
            bind:value={company}
            class="w-full pl-10 pr-3 py-2.5 bg-background-dark border border-border-dark rounded-lg text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
            placeholder="Apex Cyber Corp"
          />
        </div>
      </div>

      <div class="space-y-1.5">
        <label for="regEmail" class="font-semibold text-text-secondary">Corporate Email</label>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"><Mail size={14} /></span>
          <input
            id="regEmail"
            type="email"
            required
            bind:value={email}
            class="w-full pl-10 pr-3 py-2.5 bg-background-dark border border-border-dark rounded-lg text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
            placeholder="admin@corp-apex.com"
          />
        </div>
      </div>

      <div class="space-y-1.5">
        <label for="regPass" class="font-semibold text-text-secondary">Password</label>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted"><Lock size={14} /></span>
          <input
            id="regPass"
            type="password"
            required
            bind:value={password}
            class="w-full pl-10 pr-3 py-2.5 bg-background-dark border border-border-dark rounded-lg text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
            placeholder="Choose password..."
          />
        </div>
      </div>

      <button
        type="submit"
        class="w-full py-2.5 bg-brand-info hover:bg-brand-info/95 text-white rounded-lg font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer text-xs"
      >
        <span>Register Organization</span>
        <ArrowRight size={14} />
      </button>
    </form>

    <!-- Sign in redirect link -->
    <div class="text-center text-[10px] text-text-muted pt-2">
      <span>Already have an account? </span>
      <a href="/login" class="text-brand-info hover:underline">Sign in instead</a>
    </div>
  </div>
</div>
