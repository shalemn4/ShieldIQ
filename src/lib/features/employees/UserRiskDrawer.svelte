<script lang="ts">
  import type { Employee, Course } from '../../types';
  import { X, ShieldAlert, Award, Calendar, ExternalLink, Mail, Key, MessageSquare, AlertOctagon } from '@lucide/svelte';
  import { generateEmployeeTimeline, mockCourses } from '../../stores/db';
  import { getRiskColorClass } from '../../utils/risk-engine';

  let { employee, onClose }: { employee: Employee | null; onClose: () => void } = $props();

  // Generate timeline entries deterministically when employee shifts
  const timeline = $derived(employee ? generateEmployeeTimeline(employee) : []);
  
  // Calculate completed and pending training courses
  const courseStatusList = $derived.by(() => {
    if (!employee) return [];
    
    // Assign completed courses based on employee.trainingCompleted
    const courseIds = ['course-phishing', 'course-mfa', 'course-passwords', 'course-browsing', 'course-data'];
    const completedIds = courseIds.slice(0, employee.trainingCompleted);
    
    return mockCourses.map(c => {
      const isCompleted = completedIds.includes(c.id);
      return {
        ...c,
        status: isCompleted ? 'Completed' : 'Assigned (Overdue)'
      };
    });
  });

  const riskBadge = $derived(employee ? getRiskColorClass(employee.riskLevel) : { bg: '', text: '', border: '' });
</script>

<!-- Backdrop overlay -->
{#if employee}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
  <div
    class="fixed inset-0 bg-[#000000]/60 backdrop-blur-xs z-50 flex justify-end"
    onclick={onClose}
  >
    <!-- Drawer Panel sliding from right -->
    <!-- svelte-ignore a11y_click_events_have_key_events -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <div
      class="w-full max-w-lg bg-surface border-l border-border-dark h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-250 ease-out"
      onclick={(e) => e.stopPropagation()}
    >
      <!-- Header -->
      <div class="p-6 border-b border-border-dark flex items-center justify-between bg-elevated/45">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-full bg-border-dark flex items-center justify-center font-bold text-text-primary text-sm uppercase">
            {employee.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h3 class="text-sm font-bold text-text-primary">{employee.name}</h3>
            <p class="text-[10px] text-text-muted">{employee.email} • {employee.department}</p>
          </div>
        </div>
        <button
          onclick={onClose}
          class="p-1.5 rounded-lg border border-border-dark hover:bg-border-dark/65 text-text-muted hover:text-text-primary transition-colors cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>

      <!-- Scrollable Contents -->
      <div class="flex-1 overflow-y-auto p-6 space-y-6">
        <!-- Risk Metrics Overview Grid -->
        <div class="grid grid-cols-3 gap-4">
          <!-- Risk Score -->
          <div class="bg-card-bg border border-border-dark rounded-xl p-3.5 text-center">
            <p class="text-[9px] uppercase tracking-wider text-text-muted font-bold">Risk Score</p>
            <p class="text-2xl font-extrabold text-text-primary mt-1.5">{employee.riskScore}</p>
            <span class="inline-block text-[8px] uppercase px-1.5 py-0.5 border rounded-md font-semibold mt-2 {riskBadge.bg} {riskBadge.text} {riskBadge.border}">
              {employee.riskLevel}
            </span>
          </div>

          <!-- Total Phish Click -->
          <div class="bg-card-bg border border-border-dark rounded-xl p-3.5 text-center">
            <p class="text-[9px] uppercase tracking-wider text-text-muted font-bold">Clicks</p>
            <p class="text-2xl font-extrabold text-brand-danger mt-1.5">{employee.clicks}</p>
            <p class="text-[8px] text-text-muted mt-2">
              Creds: <span class="text-text-primary font-bold">{employee.credentialSubmissions}</span>
            </p>
          </div>

          <!-- Total Reports -->
          <div class="bg-card-bg border border-border-dark rounded-xl p-3.5 text-center">
            <p class="text-[9px] uppercase tracking-wider text-text-muted font-bold">Reports</p>
            <p class="text-2xl font-extrabold text-brand-success mt-1.5">{employee.reports}</p>
            <p class="text-[8px] text-text-muted mt-2">
              Active: <span class="text-text-primary font-bold">{employee.campaignsParticipated} campaigns</span>
            </p>
          </div>
        </div>

        <!-- Security Training Performance -->
        <div class="space-y-3">
          <h4 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
            <Award size={14} class="text-brand-info" />
            <span>Security Awareness Progress</span>
          </h4>
          <div class="border border-border-dark rounded-xl overflow-hidden divide-y divide-border-dark/65 bg-card-bg/40">
            {#each courseStatusList as crs}
              <div class="p-3.5 flex items-center justify-between text-xs">
                <div>
                  <h5 class="font-bold text-text-primary leading-tight">{crs.title}</h5>
                  <p class="text-[9px] text-text-muted mt-0.5">Category: {crs.category} • {crs.durationMinutes}m</p>
                </div>
                {#if crs.status === 'Completed'}
                  <span class="text-[9px] font-mono px-2 py-0.5 bg-brand-success/10 text-brand-success border border-brand-success/20 rounded-md font-semibold">
                    Completed
                  </span>
                {:else}
                  <span class="text-[9px] font-mono px-2 py-0.5 bg-brand-warning/10 text-brand-warning border border-brand-warning/20 rounded-md font-semibold">
                    Overdue
                  </span>
                {/if}
              </div>
            {/each}
          </div>
        </div>

        <!-- Dynamic Event Timeline -->
        <div class="space-y-4">
          <h4 class="text-xs font-bold text-text-primary flex items-center gap-1.5">
            <Calendar size={14} class="text-brand-info" />
            <span>Behavior Activity Log</span>
          </h4>

          <div class="relative border-l border-border-dark ml-2.5 pl-6 space-y-5">
            {#each timeline as ev}
              <div class="relative">
                <!-- Bullet dot marker -->
                <span class="absolute -left-[30px] top-1 w-3 h-3 rounded-full border-2 border-surface flex items-center justify-center
                  {ev.type === 'click' ? 'bg-brand-warning ring-4 ring-brand-warning/10' :
                   ev.type === 'credential' ? 'bg-brand-danger ring-4 ring-brand-danger/10' :
                   ev.type === 'report' ? 'bg-brand-success ring-4 ring-brand-success/10' :
                   ev.type === 'training' ? 'bg-brand-info ring-4 ring-brand-info/10' :
                   'bg-text-muted'}"
                ></span>

                <!-- Bullet block -->
                <div>
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-bold text-text-primary">{ev.title}</span>
                    <span class="text-[9px] text-text-muted font-mono">
                      {new Date(ev.timestamp).toLocaleDateString([], { month: 'short', day: '2-digit' })}
                    </span>
                  </div>
                  <p class="text-[10px] text-text-secondary leading-normal mt-0.5">{ev.description}</p>
                </div>
              </div>
            {/each}
          </div>
        </div>
      </div>
      
      <!-- Drawer Footer info -->
      <div class="p-4 border-t border-border-dark bg-background-dark/30 text-center text-[9px] text-text-muted flex items-center justify-between px-6">
        <span>Evaluated by ShieldIQ Human Risk Engine</span>
        <span>ID: {employee.id}</span>
      </div>
    </div>
  </div>
{/if}
