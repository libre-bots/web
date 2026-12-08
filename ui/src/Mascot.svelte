<script lang="ts">
  import type { Logo } from "./bots";

  interface Props {
    logo: Logo;
    colour: string;
    eyes?: string;
    outline?: string;
    width?: number;
    height?: number;
    blink?: boolean;
    blinkDelay?: number | string;
    track?: boolean;
    antenna?: boolean;
    class?: string;
    style?: string;
  }

  let {
    logo,
    colour,
    eyes = "#2c2c2a",
    outline,
    width,
    height = width,
    blink = false,
    blinkDelay,
    track = false,
    antenna = false,
    class: className,
    style,
  }: Props = $props();
</script>

<svg
  viewBox={logo.viewBox}
  {width}
  {height}
  aria-hidden="true"
  data-track={track || undefined}
  class={className}
  {style}
>
  <path
    d={logo.body}
    fill={colour}
    stroke={outline}
    stroke-width={outline ? 22 : undefined}
    stroke-linejoin={outline ? "round" : undefined}
  />
  {#if antenna}
    <circle class="animate-antenna" cx="512" cy="235" r="40" fill="#ef9f27" />
  {/if}
  <g style:transform={track ? "translate(var(--ex, 0px), var(--ey, 0px))" : undefined}>
    <g class={{ blink }} style:animation-delay={blink && blinkDelay !== undefined ? `${blinkDelay}s` : undefined}>
      <path d={logo.eyes} fill={eyes} />
    </g>
  </g>
</svg>
