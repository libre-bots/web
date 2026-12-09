<script lang="ts">
  import type { Locale } from "@librebots/ui";
  import { TERMINAL } from "./content";
  import { HOME_COPY } from "./copy";
  import { desktop } from "./desktop-state.svelte";

  let { locale }: { locale: Locale } = $props();

  const lines = $derived(TERMINAL[locale]);
</script>

<div role="log" class="min-h-[300px] px-4 pt-3 pb-3.5 font-mono text-[12.5px] leading-[1.6]">
  {#each lines.slice(0, desktop.terminalLines) as line, i (i)}
    <div class="flex"><span class="w-[11ch] flex-none" style:color={line.colour}>{line.prompt}</span>{line.text}</div>
  {/each}
  {#if desktop.terminalLines >= lines.length}
    <div class="mt-1.5 flex items-center justify-between">
      <span>$ <span class="animate-cursor">▍</span></span>
      <button
        type="button"
        class="cursor-pointer rounded-control bg-sand px-2.5 py-[3px] text-coal"
        onclick={(event) => desktop.openTerminal(event)}
      >
        {HOME_COPY[locale].terminal.again}
      </button>
    </div>
  {/if}
</div>
