<script lang="ts">
  import { TERMINAL } from "./content";
  import { desktop } from "./desktop-state.svelte";
</script>

<div role="log" class="min-h-[300px] px-4 pt-3 pb-3.5 font-mono text-[12.5px] leading-[1.6]">
  {#each TERMINAL.slice(0, desktop.terminalLines) as line, i (i)}
    <div class="flex"><span class="w-[11ch] flex-none" style:color={line.colour}>{line.prompt}</span>{line.text}</div>
  {/each}
  {#if desktop.terminalLines >= TERMINAL.length}
    <div class="mt-1.5 flex items-center justify-between">
      <span>$ <span class="animate-cursor">▍</span></span>
      <button
        type="button"
        class="cursor-pointer rounded-control bg-sand px-2.5 py-[3px] text-coal"
        onclick={(event) => desktop.openTerminal(event)}
      >
        run again
      </button>
    </div>
  {/if}
</div>
