<script lang="ts">
  import { page } from '$app/stores';
  import { onMount } from 'svelte';
  import { campaigns, employees, templates, currentUserRole } from '$lib/stores';
  import { ROLE_PERMISSIONS } from '$lib/utils/permissions';
  import { ArrowLeft, Users, Mail, AlertTriangle, ShieldCheck, FileText, ChevronLeft, ChevronRight, ChevronsUpDown, Download } from '@lucide/svelte';
  import Chart from 'chart.js/auto';
  import type { Campaign, Employee } from '$lib/types';

  let campaignId = $state('');
  
  // Svelte 5 reactive capture of campaign ID from route
  $effect(() => {
    campaignId = $page.params.id || '';
  });

  const campaign = $derived($campaigns.find(c => c.id === campaignId) as Campaign);
  const template = $derived($templates.find(t => t.id === campaign?.templateId));

  // Determine recipient outcomes based on employee behavior characteristics
  const recipientResults = $derived.by(() => {
    if (!campaign) return [];
    
    return $employees.map(emp => {
      let status: 'Delivered' | 'Opened' | 'Clicked' | 'Credentials Submitted' | 'Reported' = 'Delivered';
      
      const behaviorHash = (emp.id.charCodeAt(emp.id.length - 1) + campaignId.charCodeAt(campaignId.length - 1)) % 10;
      
      if (campaign.status === 'Completed' || campaign.status === 'Running') {
        if (emp.riskLevel === 'Critical') {
          status = 'Credentials Submitted';
        } else if (emp.riskLevel === 'High') {
          status = behaviorHash > 4 ? 'Credentials Submitted' : 'Clicked';
        } else if (emp.riskLevel === 'Medium') {
          status = behaviorHash > 6 ? 'Clicked' : 'Opened';
        } else {
          // Low risk employees report
          status = behaviorHash > 3 ? 'Reported' : 'Opened';
        }
      }
      
      return {
        id: emp.id,
        name: emp.name,
        email: emp.email,
        department: emp.department,
        riskScore: emp.riskScore,
        status
      };
    });
  });

  // Analytics Aggregates
  const deliveredCount = $derived(recipientResults.filter(r => r.status === 'Delivered').length);
  const openedCount = $derived(recipientResults.filter(r => r.status === 'Opened').length);
  const clickedCount = $derived(recipientResults.filter(r => r.status === 'Clicked').length);
  const submittedCount = $derived(recipientResults.filter(r => r.status === 'Credentials Submitted').length);
  const reportedCount = $derived(recipientResults.filter(r => r.status === 'Reported').length);

  // Pagination & Filtering state
  let tableSearch = $state('');
  let tableFilter = $state<'All' | 'Delivered' | 'Opened' | 'Clicked' | 'Credentials Submitted' | 'Reported'>('All');
  let currentPage = $state(1);
  const itemsPerPage = 8;
  
  let sortField = $state<'name' | 'department' | 'status' | 'riskScore'>('name');
  let sortDirection = $state<'asc' | 'desc'>('asc');

  // Filter & Search table results
  const sortedAndFilteredRecipients = $derived.by(() => {
    let list = recipientResults;
    
    if (tableFilter !== 'All') {
      list = list.filter(r => r.status === tableFilter);
    }
    
    if (tableSearch) {
      const q = tableSearch.toLowerCase().trim();
      list = list.filter(r => 
        r.name.toLowerCase().includes(q) || 
        r.email.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q)
      );
    }

    // Sort
    list.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc' 
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      } else {
        // Number sorting
        return sortDirection === 'asc'
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number);
      }
    });

    return list;
  });

  const paginatedRecipients = $derived(
    sortedAndFilteredRecipients.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  );

  const totalPages = $derived(Math.ceil(sortedAndFilteredRecipients.length / itemsPerPage));

  // Reset page when filters shift
  $effect(() => {
    if (tableSearch || tableFilter) {
      currentPage = 1;
    }
  });

  // ChartJS implementation
  let chartCanvas = $state<HTMLCanvasElement | null>(null);
  let chartInstance: Chart | null = null;

  function renderChart() {
    if (chartInstance) {
      chartInstance.destroy();
    }
    
    if (!chartCanvas) return;
    
    chartInstance = new Chart(chartCanvas, {
      type: 'doughnut',
      data: {
        labels: ['Delivered', 'Opened', 'Clicked', 'Submitted Credentials', 'Reported'],
        datasets: [{
          data: [deliveredCount, openedCount, clickedCount, submittedCount, reportedCount],
          backgroundColor: ['#2A2A2A', '#3B82F6', '#F59E0B', '#EF4444', '#22C55E'],
          borderWidth: 1,
          borderColor: '#111111'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        cutout: '75%'
      }
    });
  }

  // Reactive chart redraw when metrics change
  $effect(() => {
    if (campaign && recipientResults.length > 0 && chartCanvas) {
      renderChart();
    }
  });

  onMount(() => {
    return () => {
      chartInstance?.destroy();
    };
  });

  function toggleSort(field: typeof sortField) {
    if (sortField === field) {
      sortDirection = sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      sortField = field;
      sortDirection = 'asc';
    }
  }

  function getStatusBadgeClass(status: string) {
    switch (status) {
      case 'Delivered': return 'text-text-muted bg-border-dark border-border-dark/60';
      case 'Opened': return 'text-brand-info bg-brand-info/10 border-brand-info/20';
      case 'Clicked': return 'text-brand-warning bg-brand-warning/10 border-brand-warning/20';
      case 'Credentials Submitted': return 'text-brand-danger bg-brand-danger/10 border-brand-danger/20';
      case 'Reported': return 'text-brand-success bg-brand-success/10 border-brand-success/20';
      default: return 'text-text-muted bg-border-dark';
    }
  }

  // Department Analytics breakdown
  const departmentBreakdown = $derived.by(() => {
    const deptTotals: Record<string, { total: number; clicked: number; reported: number }> = {};
    
    recipientResults.forEach(r => {
      if (!deptTotals[r.department]) {
        deptTotals[r.department] = { total: 0, clicked: 0, reported: 0 };
      }
      deptTotals[r.department].total++;
      if (r.status === 'Clicked' || r.status === 'Credentials Submitted') {
        deptTotals[r.department].clicked++;
      }
      if (r.status === 'Reported') {
        deptTotals[r.department].reported++;
      }
    });

    return Object.keys(deptTotals).map(name => {
      const { total, clicked, reported } = deptTotals[name];
      return {
        name,
        clickRate: parseFloat(((clicked / total) * 100).toFixed(1)),
        reportRate: parseFloat(((reported / total) * 100).toFixed(1))
      };
    }).sort((a, b) => b.clickRate - a.clickRate);
  });

  const canExport = $derived(ROLE_PERMISSIONS[$currentUserRole]?.canViewAuditLogs ?? false);
</script>

{#if campaign}
  <div class="space-y-6">
    <!-- Back to center link -->
    <a href="/campaigns" class="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-primary transition-colors">
      <ArrowLeft size={12} />
      <span>Back to Campaign Center</span>
    </a>

    <!-- Top Campaign Header -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold tracking-tight text-text-primary">{campaign.name}</h1>
        <p class="text-xs text-text-muted mt-1">
          Owner: {campaign.createdBy} • Launch Date: {campaign.launchDate}
        </p>
      </div>

      <!-- Export Report Trigger -->
      {#if canExport}
        <button
          onclick={() => alert('Exporting Campaign Executive PDF Report... (Simulated SQS Event trigger fired)')}
          class="flex items-center gap-2 px-3 py-1.5 border border-border-dark hover:bg-border-dark/50 rounded-lg text-xs font-semibold transition-colors cursor-pointer"
        >
          <Download size={14} />
          <span>Export Report</span>
        </button>
      {/if}
    </div>

    <!-- Analytics Dashboard Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Doughnut Chart Canvas card -->
      <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col items-center">
        <h3 class="text-xs font-bold text-text-primary self-start mb-4">Event Distribution</h3>
        <div class="relative w-40 h-40">
          <canvas bind:this={chartCanvas}></canvas>
          <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span class="text-xl font-extrabold text-text-primary">{recipientResults.length}</span>
            <span class="text-[9px] uppercase tracking-wider text-text-muted font-bold">Recipients</span>
          </div>
        </div>

        <!-- Legend -->
        <div class="w-full grid grid-cols-2 gap-2 mt-4 text-[10px] text-text-secondary">
          <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded bg-[#3B82F6]"></span><span>Opened ({openedCount})</span></div>
          <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded bg-[#F59E0B]"></span><span>Clicked ({clickedCount})</span></div>
          <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded bg-[#EF4444]"></span><span>Submitted ({submittedCount})</span></div>
          <div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded bg-[#22C55E]"></span><span>Reported ({reportedCount})</span></div>
        </div>
      </div>

      <!-- Overview Stats Grid -->
      <div class="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
        <!-- Click rate -->
        <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-text-muted">Simulated Failure (Click Rate)</span>
            <div class="p-1.5 rounded bg-brand-danger/10 text-brand-danger"><AlertTriangle size={16} /></div>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-extrabold text-text-primary">{campaign.clickRate}%</p>
            <p class="text-[10px] text-text-muted mt-1">Average click rate for simulated links in emails.</p>
          </div>
        </div>

        <!-- Report rate -->
        <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-text-muted">Simulated Success (Report Rate)</span>
            <div class="p-1.5 rounded bg-brand-success/10 text-brand-success"><ShieldCheck size={16} /></div>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-extrabold text-text-primary">{campaign.reportRate}%</p>
            <p class="text-[10px] text-text-muted mt-1">Employees who successfully reported the threat.</p>
          </div>
        </div>

        <!-- Credentials Submitted -->
        <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-text-muted">Credential Leaks</span>
            <div class="p-1.5 rounded bg-purple-500/10 text-purple-400"><Users size={16} /></div>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-extrabold text-text-primary">{submittedCount}</p>
            <p class="text-[10px] text-text-muted mt-1">Employees who submitted Active Directory passwords.</p>
          </div>
        </div>

        <!-- Overall Risk Impact -->
        <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col justify-between">
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold text-text-muted">Campaign Risk Score</span>
            <div class="p-1.5 rounded bg-brand-info/10 text-brand-info"><FileText size={16} /></div>
          </div>
          <div class="mt-4">
            <p class="text-3xl font-extrabold text-text-primary">{campaign.riskImpact}</p>
            <p class="text-[10px] text-text-muted mt-1">Computed risk impact of the phishing vector.</p>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left: Email Template Visualizer -->
      <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col">
        <h3 class="text-xs font-bold text-text-primary mb-4 flex items-center gap-1.5">
          <Mail size={14} />
          <span>Email Template Preview</span>
        </h3>

        {#if template}
          <div class="flex-1 bg-background-dark border border-border-dark rounded-lg overflow-hidden flex flex-col max-h-96">
            <!-- Email Meta Headers -->
            <div class="p-3 border-b border-border-dark text-[10px] space-y-1 bg-surface/50 text-text-secondary">
              <p><span class="text-text-muted font-medium">From:</span> {template.senderName} &lt;{template.senderEmail}&gt;</p>
              <p><span class="text-text-muted font-medium">Subject:</span> {template.subject}</p>
            </div>
            
            <!-- Email Body Content rendering blocks -->
            <div class="p-4 flex-1 overflow-y-auto space-y-3.5 text-xs text-text-secondary leading-relaxed bg-[#FFFFFF] text-[#1F2937]">
              {#each template.blocks as block}
                {#if block.type === 'header'}
                  <div class="font-extrabold text-center text-sm border-b border-gray-200 pb-2 text-gray-900 tracking-wider">
                    {block.content}
                  </div>
                {:else if block.type === 'text'}
                  <p>{block.content}</p>
                {:else if block.type === 'button'}
                  <div class="text-center py-2">
                    <button
                      class="px-5 py-2.5 rounded font-bold text-xs"
                      style="background-color: {block.style?.backgroundColor || '#2563EB'}; color: {block.style?.color || '#FFFFFF'}"
                    >
                      {block.content}
                    </button>
                  </div>
                {:else if block.type === 'divider'}
                  <hr class="border-gray-200 my-2" />
                {:else if block.type === 'footer'}
                  <div class="text-[9px] text-gray-400 text-center pt-2 mt-4 border-t border-gray-100">
                    {block.content}
                  </div>
                {/if}
              {/each}
            </div>
          </div>
        {:else}
          <div class="flex-1 p-8 text-center text-text-muted text-xs">
            Template layouts not defined.
          </div>
        {/if}
      </div>

      <!-- Right: Department Performance breakdown -->
      <div class="lg:col-span-2 bg-surface border border-border-dark rounded-xl p-5">
        <h3 class="text-xs font-bold text-text-primary mb-4">Department Metrics Breakdown</h3>
        <div class="space-y-4">
          {#each departmentBreakdown as dept}
            <div class="space-y-1.5">
              <div class="flex items-center justify-between text-xs font-semibold">
                <span class="text-text-primary">{dept.name}</span>
                <span class="text-text-secondary">
                  Clicks: <span class="text-brand-danger">{dept.clickRate}%</span> • Reports: <span class="text-brand-success">{dept.reportRate}%</span>
                </span>
              </div>
              <!-- Multi-bar line showing click vs report -->
              <div class="w-full bg-border-dark h-2.5 rounded-full overflow-hidden flex">
                <div class="bg-brand-danger h-full" style="width: {dept.clickRate}%" title="Click Rate"></div>
                <div class="bg-brand-success h-full" style="width: {dept.reportRate}%" title="Report Rate"></div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>

    <!-- Recipient Directory Results Table (TanStack style) -->
    <div class="bg-surface border border-border-dark rounded-xl p-5">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <h3 class="text-xs font-bold text-text-primary">Detailed Recipient Logs</h3>
        
        <!-- Filters & Search -->
        <div class="flex flex-wrap items-center gap-3">
          <div class="relative">
            <input
              bind:value={tableSearch}
              type="text"
              placeholder="Search employee or dept..."
              class="pl-3 pr-8 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-[11px] text-text-primary focus:outline-hidden w-44"
            />
          </div>

          <select
            bind:value={tableFilter}
            class="px-2 py-1.5 bg-background-dark/50 border border-border-dark rounded-lg text-[11px] text-text-primary focus:outline-hidden"
          >
            <option value="All">All Statuses</option>
            <option value="Delivered">Delivered</option>
            <option value="Opened">Opened</option>
            <option value="Clicked">Clicked</option>
            <option value="Credentials Submitted">Submitted Credentials</option>
            <option value="Reported">Reported</option>
          </select>
        </div>
      </div>

      <!-- Responsive Table -->
      <div class="overflow-x-auto">
        <table class="w-full text-left text-xs border-collapse">
          <thead>
            <tr class="border-b border-border-dark text-text-muted font-medium bg-background-dark/20">
              <th class="p-3.5 cursor-pointer hover:text-text-primary select-none" onclick={() => toggleSort('name')}>
                <div class="flex items-center gap-1"><span>Employee</span><ChevronsUpDown size={10} /></div>
              </th>
              <th class="p-3.5 cursor-pointer hover:text-text-primary select-none" onclick={() => toggleSort('department')}>
                <div class="flex items-center gap-1"><span>Department</span><ChevronsUpDown size={10} /></div>
              </th>
              <th class="p-3.5 cursor-pointer hover:text-text-primary select-none text-center" onclick={() => toggleSort('status')}>
                <div class="flex items-center justify-center gap-1"><span>Activity Status</span><ChevronsUpDown size={10} /></div>
              </th>
              <th class="p-3.5 cursor-pointer hover:text-text-primary select-none text-right" onclick={() => toggleSort('riskScore')}>
                <div class="flex items-center justify-end gap-1"><span>Risk Score</span><ChevronsUpDown size={10} /></div>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border-dark/65">
            {#if paginatedRecipients.length === 0}
              <tr>
                <td colspan="4" class="p-8 text-center text-text-muted text-xs">No records matching search query.</td>
              </tr>
            {:else}
              {#each paginatedRecipients as row}
                <tr class="hover:bg-border-dark/15 transition-colors">
                  <td class="p-3.5">
                    <div class="font-bold text-text-primary">{row.name}</div>
                    <div class="text-[10px] text-text-muted mt-0.5">{row.email}</div>
                  </td>
                  <td class="p-3.5 text-text-secondary font-medium">{row.department}</td>
                  <td class="p-3.5 text-center">
                    <span class="inline-block text-[10px] font-mono px-2.5 py-0.5 border rounded-md uppercase font-semibold {getStatusBadgeClass(row.status)}">
                      {row.status}
                    </span>
                  </td>
                  <td class="p-3.5 text-right font-mono font-bold text-text-primary">{row.riskScore}</td>
                </tr>
              {/each}
            {/if}
          </tbody>
        </table>
      </div>

      <!-- Table Pagination Footer -->
      {#if totalPages > 1}
        <div class="flex items-center justify-between border-t border-border-dark pt-4 mt-4 text-[10px] text-text-muted">
          <span>Showing {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, sortedAndFilteredRecipients.length)} of {sortedAndFilteredRecipients.length} recipients</span>
          <div class="flex items-center gap-1.5">
            <button
              onclick={() => currentPage = Math.max(1, currentPage - 1)}
              disabled={currentPage === 1}
              class="p-1 bg-border-dark border border-border-dark rounded-md hover:bg-border-dark/60 text-text-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft size={14} />
            </button>
            <span class="font-bold px-1 text-text-primary">Page {currentPage} of {totalPages}</span>
            <button
              onclick={() => currentPage = Math.min(totalPages, currentPage + 1)}
              disabled={currentPage === totalPages}
              class="p-1 bg-border-dark border border-border-dark rounded-md hover:bg-border-dark/60 text-text-primary disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      {/if}
    </div>
  </div>
{/if}
