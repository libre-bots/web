<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    label: string;
    tip: string;
    href?: string;
    onclick?: (event: MouseEvent) => void;
    current?: boolean;
    running?: boolean;
    children: Snippet;
  }

  let { label, tip, href, onclick, current = false, running, children }: Props = $props();
</script>

{#snippet face()}
  <span
    aria-hidden="true"
    class="pointer-events-none absolute bottom-[72px] left-1/2 -translate-x-1/2 rounded-control bg-paper px-2 py-[3px] font-mono text-[11px] font-semibold whitespace-nowrap text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
  >
    {tip}
  </span>
  {@render children()}
  {#if running !== undefined}
    <span
      aria-hidden="true"
      class="absolute bottom-0 left-1/2 -ml-[2.5px] h-[5px] w-[5px] rounded-[3px] bg-paper"
      style:opacity={running ? 1 : 0}
    ></span>
  {/if}
{/snippet}

{#if href}
  <a
    class="dk group relative block w-[54px] pb-2.5"
    {href}
    aria-label={label}
    aria-current={current ? "page" : undefined}
  >
    {@render face()}
  </a>
{:else}
  <button
    type="button"
    class="dk group relative w-[54px] cursor-pointer pb-2.5"
    aria-label={label}
    aria-current={current ? "page" : undefined}
    {onclick}
  >
    {@render face()}
  </button>
{/if}
