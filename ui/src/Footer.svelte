<script lang="ts" module>
  import type { Bot } from "./bots";

  export interface FooterLink {
    label: string;
    href: string;
  }

  export interface FooterBot {
    bot: Bot;
    href: string;
    current?: boolean;
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import { UI_COPY, type Locale } from "./copy";
  import Mascot from "./Mascot.svelte";

  interface Props {
    headline: string;
    text?: string;
    links: FooterLink[];
    bots: FooterBot[];
    locale?: Locale;
    actions?: Snippet;
  }

  let { headline, text, links, bots, locale = "en", actions }: Props = $props();

  const copy = $derived(UI_COPY[locale].footer);
</script>

<footer class="bg-ink px-[clamp(14px,3vw,32px)] pt-[clamp(36px,5vw,64px)] pb-7 text-paper">
  <div class="mx-auto max-w-[1240px]">
    <div class="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
      <div class="max-w-[36em]">
        <p class="font-display text-[clamp(26px,3.2vw,44px)] leading-[1.05] font-extrabold">{headline}</p>
        {#if text}
          <p class="mt-3 text-base leading-normal text-sand">{text}</p>
        {/if}
      </div>
      <div class="flex flex-col items-start gap-3.5">
        <nav aria-label={copy.links} class="flex flex-wrap gap-x-[22px] gap-y-2.5 font-mono text-sm font-semibold">
          {#each links as { label, href } (label)}
            <a class="text-paper underline" {href}>{label}</a>
          {/each}
        </nav>
        {@render actions?.()}
      </div>
    </div>
    <nav aria-label={copy.bots} class="mt-9 flex flex-wrap gap-x-[26px] gap-y-3.5 border-t-2 border-line pt-6">
      {#each bots as { bot, href, current } (bot.slug)}
        <a
          {href}
          aria-current={current ? "page" : undefined}
          class={[
            "flex items-center gap-2 font-mono text-[13px] font-semibold text-paper underline-offset-[5px]",
            current ? "underline" : "no-underline",
          ]}
        >
          <Mascot logo={bot.logo} colour={bot.colour} width={30} track />
          {bot.short}
        </a>
      {/each}
    </nav>
  </div>
</footer>
