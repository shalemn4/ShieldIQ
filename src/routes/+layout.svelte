<script lang="ts">
  import './layout.css';
  import { page } from '$app/stores';
  import Sidebar from '$lib/components/layout/Sidebar.svelte';
  import Header from '$lib/components/layout/Header.svelte';
  import Footer from '$lib/components/layout/Footer.svelte';
  import CommandPalette from '$lib/components/layout/CommandPalette.svelte';

  let { children } = $props();

  let isAuthPage = $state(false);
  $effect(() => {
    const path = $page.url.pathname;
    isAuthPage = path === '/login' || path === '/register' || path === '/forgot-password';
  });
</script>

<svelte:head>
  <title>ShieldIQ — Security Awareness & Human Risk Platform</title>
</svelte:head>

{#if isAuthPage}
  <main class="min-h-screen bg-background-dark text-text-primary">
    {@render children()}
  </main>
{:else}
  <div class="flex min-h-screen bg-background-dark text-text-primary">
    <!-- Left Column Navigation -->
    <Sidebar />
    
    <!-- Right Column Content Viewport -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Top Action Navbar -->
      <Header />
      
      <!-- Main Content Frame -->
      <main class="flex-1 flex flex-col p-8 overflow-x-hidden">
        {@render children()}
      </main>
      
      <!-- Tech Stack Footer -->
      <Footer />
    </div>
  </div>
  
  <!-- Global Overlay Modals -->
  <CommandPalette />
{/if}
