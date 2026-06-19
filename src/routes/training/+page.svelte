<script lang="ts">
  import { employees, auditLogs, currentUser } from '$lib/stores';
  import { addNotification } from '$lib/stores/notifications';
  import { mockCourses } from '$lib/stores/db';
  import { calculateRiskScore, getRiskLevel } from '$lib/utils/risk-engine';
  import { Award, GraduationCap, Users, Clock, ArrowRight, PlayCircle, Send, Check } from '@lucide/svelte';

  let simulatedLoading = $state(false);
  let completeSuccess = $state(false);

  // Trigger SQS reminder
  function sendReminders() {
    alert('AWS SQS Alert triggered: Sending training reminder notifications to 38 overdue employees.');
  }

  // Simulate course completion for 25 random employees to demonstrate live reactivity
  function simulateCompletions(courseId: string, courseTitle: string) {
    simulatedLoading = true;
    completeSuccess = false;

    setTimeout(() => {
      employees.update(list => {
        // Pick 25 random employees who haven't completed everything
        let updatedCount = 0;
        const result = list.map(emp => {
          if (updatedCount < 25 && emp.trainingCompleted < 5 && Math.random() > 0.4) {
            updatedCount++;
            const newTrainingCompleted = emp.trainingCompleted + 1;
            
            // Subtract clicks or keep them
            const newClicks = Math.max(0, emp.clicks - 1); // training decreases vulnerability
            const newScore = calculateRiskScore({
              clicks: newClicks,
              credentialSubmissions: emp.credentialSubmissions,
              reports: emp.reports,
              trainingCompleted: newTrainingCompleted
            });

            return {
              ...emp,
              clicks: newClicks,
              trainingCompleted: newTrainingCompleted,
              riskScore: newScore,
              riskLevel: getRiskLevel(newScore)
            };
          }
          return emp;
        });

        // Add Notification Alert
        addNotification({
          organizationId: 'org_apex_cyber_01',
          type: 'campaign_completed',
          title: 'Training Compliance Event',
          message: `Simulation: 25 employees completed awareness module "${courseTitle}".`
        });

        // Add Audit Log
        auditLogs.update(logs => [{
          id: `log-${Date.now()}`,
          organizationId: 'org_apex_cyber_01',
          action: 'Training Completed',
          performedBy: 'Simulation Engine',
          details: `Batch completion of "${courseTitle}" triggered for 25 employees. Risk score updated.`,
          ipAddress: '127.0.0.1',
          timestamp: new Date().toISOString()
        }, ...logs]);

        return result;
      });

      simulatedLoading = false;
      completeSuccess = true;
      setTimeout(() => { completeSuccess = false; }, 3000);
    }, 800);
  }

  // Compliance calculations
  const totalEmployeesCount = $derived($employees.length);
  const totalCompletedCourses = $derived($employees.reduce((acc, e) => acc + e.trainingCompleted, 0));
  const completionPercentage = $derived(Math.round((totalCompletedCourses / (totalEmployeesCount * 5)) * 100));
</script>

<div class="space-y-6">
  <!-- Section Title -->
  <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
    <div>
      <h1 class="text-2xl font-bold tracking-tight text-text-primary">Awareness Training Center</h1>
      <p class="text-xs text-text-muted mt-1">Deploy training modules, enforce completion goals, and run interactive course completion simulations.</p>
    </div>

    <!-- Actions -->
    <button
      onclick={sendReminders}
      class="flex items-center gap-2 px-3.5 py-2 border border-border-dark hover:bg-border-dark/60 text-text-secondary hover:text-text-primary rounded-lg text-xs font-semibold transition-colors cursor-pointer"
    >
      <Send size={14} />
      <span>Trigger Overdue Reminders</span>
    </button>
  </div>

  <!-- Compliance aggregates widgets -->
  <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <div class="bg-surface border border-border-dark rounded-xl p-5 flex items-center gap-4">
      <div class="p-3 rounded bg-brand-success/10 text-brand-success"><GraduationCap size={22} /></div>
      <div>
        <p class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Compliance Score</p>
        <h3 class="text-xl font-extrabold text-text-primary mt-1">{completionPercentage}% Completed</h3>
        <div class="w-48 bg-border-dark h-1.5 rounded-full mt-2 overflow-hidden">
          <div class="bg-brand-success h-full rounded-full" style="width: {completionPercentage}%"></div>
        </div>
      </div>
    </div>

    <div class="bg-surface border border-border-dark rounded-xl p-5 flex items-center gap-4">
      <div class="p-3 rounded bg-brand-info/10 text-brand-info"><Award size={22} /></div>
      <div>
        <p class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Total Modules Finished</p>
        <h3 class="text-xl font-extrabold text-text-primary mt-1">{totalCompletedCourses} Certificates</h3>
        <p class="text-[9px] text-text-muted mt-1.5">Across 150 tracked employee profiles</p>
      </div>
    </div>

    <div class="bg-surface border border-border-dark rounded-xl p-5 flex items-center gap-4">
      <div class="p-3 rounded bg-brand-warning/10 text-brand-warning"><Users size={22} /></div>
      <div>
        <p class="text-[10px] text-text-muted font-bold uppercase tracking-wider">Pending Training Reminders</p>
        <h3 class="text-xl font-extrabold text-brand-warning mt-1">38 Employees</h3>
        <p class="text-[9px] text-text-muted mt-1.5">Exceeded the 14-day policy grace period</p>
      </div>
    </div>
  </div>

  {#if completeSuccess}
    <div class="bg-brand-success/15 border border-brand-success/30 text-brand-success rounded-lg p-3 text-xs flex items-center gap-2 animate-in fade-in duration-150 select-none">
      <Check size={16} />
      <span>Training event simulation successful! 25 employees completed coursework. Risk indexes updated.</span>
    </div>
  {/if}

  <!-- Courses Grid Layout -->
  <div class="space-y-4">
    <h3 class="text-xs font-bold text-text-primary uppercase tracking-wider">Security Awareness Catalog</h3>
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {#each mockCourses as course (course.id)}
        <div class="bg-surface border border-border-dark rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div class="space-y-2">
            <!-- Header -->
            <div class="flex items-start justify-between">
              <div>
                <span class="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 bg-border-dark text-text-secondary rounded">
                  {course.category}
                </span>
                <h4 class="text-sm font-bold text-text-primary mt-2">{course.title}</h4>
              </div>
              <div class="flex items-center gap-1 text-[10px] text-text-muted">
                <Clock size={12} />
                <span>{course.durationMinutes} Min</span>
              </div>
            </div>
            
            <p class="text-xs text-text-secondary leading-normal">{course.description}</p>
          </div>

          <!-- Bottom: Sim completions and stats -->
          <div class="pt-4 border-t border-border-dark flex flex-wrap items-center justify-between gap-4">
            <div class="text-[10px] text-text-muted">
              <span>Completed: <strong class="text-text-secondary">{course.completionCount}</strong> / {course.enrollmentCount}</span>
            </div>
            
            <!-- Complete course simulation trigger -->
            <button
              disabled={simulatedLoading}
              onclick={() => simulateCompletions(course.id, course.title)}
              class="flex items-center gap-1.5 px-3 py-1.5 bg-border-dark border border-border-dark hover:border-text-secondary hover:text-text-primary rounded-lg text-xs font-semibold text-text-secondary transition-all disabled:opacity-40 cursor-pointer"
            >
              <PlayCircle size={14} class="text-brand-success" />
              <span>Simulate completion (25 users)</span>
            </button>
          </div>
        </div>
      {/each}
    </div>
  </div>
</div>
