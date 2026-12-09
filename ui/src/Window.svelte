<script lang="ts">
  import type { Snippet } from "svelte";
  import type { Logo } from "./bots";
  import { UI_COPY, type Locale } from "./copy";

  interface Props {
    label: string;
    title: string;
    icon: Logo;
    accent?: string | null;
    active?: boolean;
    dark?: boolean;
    status: string;
    statusLive?: boolean;
    shadow: string;
    closing?: boolean;
    pop?: boolean;
    class?: string;
    style?: string;
    onminimise: (event: MouseEvent) => void;
    onclose: (event: MouseEvent) => void;
    onpointerdown?: (event: PointerEvent) => void;
    ongrab?: (event: PointerEvent) => void;
    locale?: Locale;
    statusEnd?: Snippet;
    children: Snippet;
  }

  let {
    label,
    title,
    icon,
    accent = null,
    active = true,
    dark = false,
    status,
    statusLive = false,
    shadow,
    closing = false,
    pop = true,
    class: className,
    style,
    onminimise,
    onclose,
    onpointerdown,
    ongrab,
    locale = "en",
    statusEnd,
    children,
  }: Props = $props();

  const copy = $derived(UI_COPY[locale].window);
  const bar = $derived(active ? (accent ?? "#2c2c2a") : "#e4e1d6");
  const stripe = $derived(
    active
      ? `repeating-linear-gradient(180deg,${accent ? "#1b1b1a30" : "#f1efe826"} 0 2px,transparent 2px 5px)`
      : "none",
  );
  const iconBody = $derived(active && !accent ? "#f1efe8" : active ? "#2c2c2a" : (accent ?? "#2c2c2a"));
  const iconEyes = $derived(active ? (accent ?? "#2c2c2a") : accent ? "#2c2c2a" : "#f1efe8");
</script>

<section
  aria-label={label}
  class={[
    "box-content overflow-hidden rounded-window border-2 border-paper",
    closing ? "animate-shrink" : pop && "animate-pop",
    dark ? "bg-coal text-sand" : "bg-paper text-ink",
    className,
  ]}
  {style}
  style:box-shadow={shadow}
  {onpointerdown}
>
  <div
    class={[
      "box-content flex h-[34px] flex-none items-center gap-2.5 border-b-2 border-night pr-1.5 pl-2.5 font-mono text-xs font-semibold",
      active && !accent ? "text-paper" : "text-ink",
      ongrab && "cursor-grab",
    ]}
    style:background-color={bar}
    style:background-image={stripe}
    role="presentation"
    onpointerdown={ongrab}
  >
    <svg
      viewBox={icon.viewBox}
      width="18"
      height="18"
      aria-hidden="true"
      class="box-content flex-none rounded-[5px] p-[2px]"
      style:background={bar}
    >
      <path d={icon.body} fill={iconBody} />
      <path d={icon.eyes} fill={iconEyes} />
    </svg>
    <span class="flex min-w-0 flex-1 justify-center">
      <span
        class="overflow-hidden rounded-control px-2.5 py-[2px] text-ellipsis whitespace-nowrap"
        style:background={bar}
      >
        {title}
      </span>
    </span>
    <span class="flex rounded-control p-[2px]" style:background={bar}>
      <button
        type="button"
        class="group cursor-pointer px-[3px] py-[2px]"
        aria-label={copy.minimise(label)}
        onclick={onminimise}
      >
        <span
          class="box-content block h-[19px] w-[9px] rounded-[7px] border-2 border-current transition-transform duration-[120ms] group-hover:scale-y-25"
        ></span>
      </button>
      <button
        type="button"
        class="group cursor-pointer px-[3px] py-[2px]"
        aria-label={copy.close(label)}
        onclick={onclose}
      >
        <span
          class="box-content block h-[19px] w-[9px] rounded-[7px] border-2 border-current bg-current transition-transform duration-[120ms] group-hover:scale-y-25"
        ></span>
      </button>
    </span>
  </div>
  {@render children()}
  <div
    class={[
      "flex flex-none items-center justify-between gap-2.5 border-t-[1.5px] px-3 py-1 font-mono text-[11px]",
      dark ? "border-line text-fog" : "border-dust text-stone",
    ]}
  >
    <span class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap" aria-live={statusLive ? "polite" : undefined}>
      {status}
    </span>
    {#if statusEnd}
      {@render statusEnd()}
    {:else}
      <span aria-hidden="true">MIT</span>
    {/if}
  </div>
</section>
