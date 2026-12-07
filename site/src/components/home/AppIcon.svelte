<script lang="ts">
  import type { DesktopIcon } from "./content";

  interface Props {
    icon: DesktopIcon;
    size: number;
    eyes?: string;
    class?: string;
  }

  let { icon, size, eyes = "#2c2c2a", class: className }: Props = $props();
</script>

<svg viewBox={icon.logo.viewBox} width={size} height={size} aria-hidden="true" class={className}>
  {#if icon.outline}
    <path d={icon.outline} fill="none" stroke="#f1efe8" stroke-width="64" stroke-linecap="round" />
  {/if}
  <path d={icon.logo.body} fill="#f1efe8" />
  <g class="blink" style:animation-delay="{icon.blinkDelay}s">
    <path d={icon.logo.eyes} fill={eyes} />
  </g>
</svg>
