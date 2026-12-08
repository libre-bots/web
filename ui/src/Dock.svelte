<script lang="ts">
  import type { Snippet } from "svelte";

  let { children }: { children: Snippet } = $props();
</script>

<nav
  aria-label="Dock"
  class="absolute bottom-3.5 left-1/2 z-[9000] flex -translate-x-1/2 items-end gap-2.5 rounded-dock border-2 border-paper bg-soot px-3.5 pt-2.5 pb-2 shadow-dock phone:static! phone:mx-3 phone:translate-none! phone:flex-wrap phone:justify-center"
>
  {@render children()}
</nav>

<style>
  nav :global {
    .dk {
      transform-origin: 50% 100%;
      transition: transform 0.28s cubic-bezier(0.3, 1.7, 0.5, 1);
    }

    .dk:hover,
    .dk:focus-visible {
      transform: translateY(-12px) scale(1.24);
    }

    .dk:hover + .dk,
    .dk:has(+ .dk:hover) {
      transform: translateY(-5px) scale(1.1);
    }
  }
</style>
