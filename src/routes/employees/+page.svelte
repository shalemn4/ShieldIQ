<script lang="ts">
  import { employees, organization, currentUserRole } from '$lib/stores';
  import { ROLE_PERMISSIONS, PLAN_FEATURES } from '$lib/utils/permissions';
  import { getRiskColorClass } from '$lib/utils/risk-engine';
  import { searchEmployees } from '$lib/utils/search';
  import UserRiskDrawer from '$lib/features/employees/UserRiskDrawer.svelte';
  import { Search, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ChevronsUpDown, Download, Info, AlertTriangle, ShieldCheck, TrendingUp, Users } from '@lucide/svelte';

  // State management
  let searchQuery = $state('');
  let selectedDept = $state('All');
  let selectedLevel = $state('All');
  let currentPage = $state(1);
  const itemsPerPage = 10;

  let sortField = $state<'name' | 'department' | 'clicks' | 'reports' | 'credentialSubmissions' | 'riskScore'>('riskScore');
  let sortDirection = $state<'asc' | 'desc'>('desc');
  
  let inspectedEmployee = $state<any | null>(null);
  let showUpgradeModal = $state(false);

  // Dynamic filter matching
  const filteredEmployees = $derived.by(() => {
    let list = $employees;

    // Department match
    if (selectedDept !== 'All') {
      list = list.filter(e => e.department === selectedDept);
    }

    // Risk level match
    if (selectedLevel !== 'All') {
      list = list.filter(e => e.riskLevel === selectedLevel);
    }

    // General text match
    return searchEmployees(list, searchQuery);
  });

  // Sorting logic
  const sortedEmployees = $derived.by(() => {
    const list = [...filteredEmployees];
    list.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      } else {
        return sortDirection === 'asc'
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number);
      }
    });
    return list;
  });

  const paginatedEmployees = $derived(
    sortedEmployees.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  );

  const totalPages = $derived(Math.ceil(sortedEmployees.length / itemsPerPage));

  // Reset pagination on filter changes
  $effect(() => {
    if (searchQuery || selectedDept || selectedLevel) {
      currentPage = 1;
    }
  });

  function toggleSort(field: typeof sortField) {
    if (sortField === field) {
      sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortDirection = 'desc'; // default high numbers first
    }
  }

  // Action restrictions
  const canExport = $derived(PLAN_FEATURES[$organization.plan]?.canExportReports ?? false);

  function handleExport() {
    if (canExport) {
      alert('Generating Employee Risk Assessments report CSV...');
    } else {
      showUpgradeModal = true;
    }
  }

  // Summary Metrics calculations
  const totalCount = $derived($employees.length);
  const criticalCount = $derived($employees.filter(e => e.riskLevel === 'Critical').length);
  const avgRisk = $derived(Math.round($employees.reduce((sum, e) => sum + e.riskScore, 0) / Math.max(1, totalCount)));
  const trainingRate = $derived(Math.round(($employees.filter(e => e.trainingCompleted >= 3).length / Math.max(1, totalCount)) * 100));

  const uniqueDepartments = $derived(['All', ...new Set($employees.map(e => e.department))]);
</script>

<div class="space-y-6">
  <!-- Title / Export Actions -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-text-primary">Human Risk Intelligence</h1>
      <p class="text-xs text-text-muted mt-1">Audit individual security profiles, track simulation errors, and monitor course compliance logs.</p>
    </div>

    <!-- Export triggers SaaS tiers check -->
    <button
      onclick={handleExport}
      class="flex items-center gap-2 px-4 py-2 bg-border-dark border border-border-dark hover:bg-border-dark/50 hover:text-text-primary rounded-lg text-xs font-semibold transition-colors cursor-pointer self-start"
    >
      <Download size={14} />
      <span>Export Risk Assessment</span>
    </button>
  </div>

  <!-- Highlights summary widgets -->
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex items-center gap-4">
      <div class="p-2.5 rounded bg-brand-info/10 text-brand-info"><Users size={20} /></div>
      <div>
        <p class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Monitored Profile</p>
        <h3 class="text-lg font-extrabold text-text-primary mt-1">{totalCount} Employees</h3>
      </div>
    </div>
    
    <div class="bg-surface border border-border-dark rounded-xl p-4 flex items-center gap-4">
      <div class="p-2.5 rounded bg-brand-danger/10 text-brand-danger"><AlertTriangle size={20} /></div>
      <div>
        <p class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Critical Employees</p>
        <h3 class="text-lg font-extrabold text-brand-danger mt-1">{criticalCount} Users</h3>
      </div>
    </div>

    <div class="bg-surface border border-border-dark rounded-xl p-4 flex items-center gap-4">
      <div class="p-2.5 rounded bg-brand-warning/10 text-brand-warning"><TrendingUp size={20} /></div>
      <div>
        <p class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Avg Risk Index</p>
        <h3 class="text-lg font-extrabold text-text-primary mt-1">{avgRisk} / 100</h3>
      </div>
    </div>

    <div class="bg-surface border border-border-dark rounded-xl p-4 flex items-center gap-4">
      <div class="p-2.5 rounded bg-brand-success/10 text-brand-success"><ShieldCheck size={20} /></div>
      <div>
        <p class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Training Compliance</p>
        <h3 class="text-lg font-extrabold text-text-primary mt-1">{trainingRate}% Completed</h3>
      </div>
    </div>
  </div>

  <!-- Search & Filters -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface p-4 border border-border-dark rounded-xl">
    <!-- Filters -->
    <div class="flex flex-wrap items-center gap-3">
      <!-- Search text -->
      <div class="relative w-56">
        <span class="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">
          <Search size={12} />
        </span>
        <input
          bind:value={searchQuery}
          type="text"
          placeholder="Filter employee or email..."
          class="w-full pl-8 pr-3 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary placeholder-text-muted focus:ring-1 focus:ring-brand-info/35 focus:outline-hidden"
        />
      </div>

      <!-- Department filter -->
      <select
        bind:value={selectedDept}
        class="px-2.5 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary focus:outline-hidden"
      >
        <option value="All">All Departments</option>
        {#each uniqueDepartments.filter(d => d !== 'All') as d}
          <option value={d}>{d}</option>
        {/each}
      </select>

      <!-- Risk Level filter -->
      <select
        bind:value={selectedLevel}
        class="px-2.5 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-xs text-text-primary focus:outline-hidden"
      >
        <option value="All">All Risk Levels</option>
        <option value="Low">Low Risk</option>
        <option value="Medium">Medium Risk</option>
        <option value="High">High Risk</option>
        <option value="Critical">Critical Risk</option>
      </select>
    </div>

    <!-- Active matches count -->
    <span class="text-[10px] text-text-muted font-mono">{sortedEmployees.length} profiles index match</span>
  </div>

  <!-- Main Directory table grid -->
  <div class="bg-surface border border-border-dark rounded-xl overflow-hidden shadow-sm">
    <div class="overflow-x-auto">
      <table class="w-full text-left text-xs border-collapse">
        <thead>
          <tr class="border-b border-border-dark text-text-muted font-medium bg-background-dark/20 select-none">
            <th class="p-4 cursor-pointer hover:text-text-primary" onclick={() => toggleSort('name')}>
              <div class="flex items-center gap-1">
                <span>Employee</span>
                {#if sortField === 'name'}
                  {sortDirection === 'asc' ? '▲' : '▼'}
                {:else}
                  <ChevronsUpDown size={10} />
                {/if}
              </div>
            </th>
            <th class="p-4 cursor-pointer hover:text-text-primary" onclick={() => toggleSort('department')}>
              <div class="flex items-center gap-1">
                <span>Department</span>
                {#if sortField === 'department'}
                  {sortDirection === 'asc' ? '▲' : '▼'}
                {:else}
                  <ChevronsUpDown size={10} />
                {/if}
              </div>
            </th>
            <th class="p-4 cursor-pointer hover:text-text-primary text-center" onclick={() => toggleSort('clicks')}>
              <div class="flex items-center justify-center gap-1">
                <span>Clicks</span>
                {#if sortField === 'clicks'}
                  {sortDirection === 'asc' ? '▲' : '▼'}
                {:else}
                  <ChevronsUpDown size={10} />
                {/if}
              </div>
            </th>
            <th class="p-4 cursor-pointer hover:text-text-primary text-center" onclick={() => toggleSort('reports')}>
              <div class="flex items-center justify-center gap-1">
                <span>Reports</span>
                {#if sortField === 'reports'}
                  {sortDirection === 'asc' ? '▲' : '▼'}
                {:else}
                  <ChevronsUpDown size={10} />
                {/if}
              </div>
            </th>
            <th class="p-4 cursor-pointer hover:text-text-primary text-center" onclick={() => toggleSort('credentialSubmissions')}>
              <div class="flex items-center justify-center gap-1">
                <span>Credential Leaks</span>
                {#if sortField === 'credentialSubmissions'}
                  {sortDirection === 'asc' ? '▲' : '▼'}
                {:else}
                  <ChevronsUpDown size={10} />
                {/if}
              </div>
            </th>
            <th class="p-4 cursor-pointer hover:text-text-primary text-right" onclick={() => toggleSort('riskScore')}>
              <div class="flex items-center justify-end gap-1">
                <span>Risk Index</span>
                {#if sortField === 'riskScore'}
                  {sortDirection === 'asc' ? '▲' : '▼'}
                {:else}
                  <ChevronsUpDown size={10} />
                {/if}
              </div>
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border-dark/65">
          {#each paginatedEmployees as emp (emp.id)}
            {@const badge = getRiskColorClass(emp.riskLevel)}
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
            <tr
              onclick={() => inspectedEmployee = emp}
              class="hover:bg-border-dark/20 transition-all duration-150 cursor-pointer select-none"
            >
              <td class="p-4 font-semibold text-text-primary">
                <div>{emp.name}</div>
                <div class="text-[10px] text-text-muted font-normal mt-0.5">{emp.email}</div>
              </td>
              <td class="p-4 text-text-secondary font-medium">{emp.department}</td>
              <td class="p-4 text-center font-mono text-text-secondary">{emp.clicks}</td>
              <td class="p-4 text-center font-mono text-text-secondary">{emp.reports}</td>
              <td class="p-4 text-center font-mono text-text-secondary">
                {#if emp.credentialSubmissions > 0}
                  <span class="text-brand-danger font-extrabold">{emp.credentialSubmissions}</span>
                {:else}
                  <span class="text-text-muted">0</span>
                {/if}
              </td>
              <td class="p-4 text-right">
                <div class="flex items-center justify-end gap-2.5">
                  <span class="font-mono font-bold text-text-primary">{emp.riskScore}</span>
                  <span class="text-[9px] font-mono px-2 py-0.5 border rounded-md font-bold uppercase {badge.bg} {badge.text} {badge.border}">
                    {emp.riskLevel}
                  </span>
                </div>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    </div>

    <!-- Paginate controls -->
    {#if totalPages > 1}
      <div class="flex items-center justify-between border-t border-border-dark p-4 bg-background-dark/10 text-[10px] text-text-muted">
        <span>Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, sortedEmployees.length)} of {sortedEmployees.length} profiles</span>
        <div class="flex items-center gap-1.5">
          <button
            onclick={() => currentPage = Math.max(1, currentPage - 1)}
            disabled={currentPage === 1}
            class="p-1 bg-border-dark border border-border-dark rounded-md hover:bg-border-dark/65 text-text-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft size={14} />
          </button>
          <span class="font-bold text-text-primary">Page {currentPage} of {totalPages}</span>
          <button
            onclick={() => currentPage = Math.min(totalPages, currentPage + 1)}
            disabled={currentPage === totalPages}
            class="p-1 bg-border-dark border border-border-dark rounded-md hover:bg-border-dark/65 text-text-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    {/if}
  </div>
</div>

<!-- Drawer overlay details binder -->
<UserRiskDrawer employee={inspectedEmployee} onClose={() => inspectedEmployee = null} />

<!-- SaaS Upgrade trigger modal -->
{#if showUpgradeModal}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="fixed inset-0 bg-[#000000]/70 backdrop-blur-xs z-50 flex items-center justify-center p-4"
    onclick={() => showUpgradeModal = false}
  >
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="w-full max-w-sm bg-elevated border border-border-dark rounded-xl p-6 text-center space-y-4 shadow-xl"
      onclick={(e) => e.stopPropagation()}
    >
      <div class="w-10 h-10 rounded-full bg-brand-info/10 text-brand-info flex items-center justify-center mx-auto">
        <Info size={20} />
      </div>
      <div>
        <h4 class="text-sm font-bold text-text-primary">Upgrade to Enterprise</h4>
        <p class="text-xs text-text-muted mt-1.5 leading-relaxed">
          Employee risk profiling downloads, aggregate assessments, and executive PDF reporting are restricted to our **Enterprise** tier users.
        </p>
      </div>
      <div class="grid grid-cols-2 gap-3 pt-2">
        <button
          onclick={() => showUpgradeModal = false}
          class="py-2 bg-border-dark border border-border-dark hover:bg-border-dark/60 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          Cancel
        </button>
        <button
          onclick={() => {
            organization.update(o => ({ ...o, plan: 'Enterprise' }));
            showUpgradeModal = false;
            alert('Apex Cyber Corp upgraded to Enterprise plan!');
          }}
          class="py-2 bg-brand-info hover:bg-brand-info/95 text-white rounded-lg text-xs font-bold transition-all cursor-pointer"
        >
          Upgrade Now
        </button>
      </div>
    </div>
  </div>
{/if}
