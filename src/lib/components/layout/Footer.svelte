<script lang="ts">
  const currentYear = new Date().getFullYear();
</script>

<footer class="mt-auto py-6 px-8 border-t border-border-dark bg-background-dark/25 text-center flex flex-col md:flex-row items-center justify-between text-xs text-text-muted gap-4">
  <div class="flex items-center gap-1.5 font-medium">
    <span>ShieldIQ v1.0</span>
    <span class="w-1 h-1 rounded-full bg-border-dark"></span>
    <span>© {currentYear} ShieldIQ. All rights reserved.</span>
  </div>
  
  <div class="flex flex-wrap justify-center items-center gap-2 text-[10px] uppercase font-mono tracking-wider">
    <span>SvelteKit 5</span>
    <span class="text-border-dark">•</span>
    <span>TypeScript</span>
    <span class="text-border-dark">•</span>
    <span>Go Gin</span>
    <span class="text-border-dark">•</span>
    <span>AWS Cloud</span>
    <span class="text-border-dark">•</span>
    <span>Terraform</span>
  </div>
</footer>
