<script lang="ts">
  import {
    BOTS_BY_LOCALE,
    BOT_STATES,
    Dock,
    DockDivider,
    DockItem,
    Mascot,
    MenuBar,
    ORG,
    Window,
    blinkDelay,
    findBot,
    type Locale,
  } from "@librebots/ui";
  import { tick } from "svelte";
  import { menuLinks, type Paths } from "../../config";
  import { STARBOARD_COPY, nextQuip, quip } from "./content";
  import { statusLines } from "./simulator";
  import { simulator } from "./simulator-state.svelte";

  interface Props {
    paths: Paths;
    servers: string;
    links: { addToDiscord: string | undefined; docs: string; github: string };
    locale: Locale;
  }

  let { paths, servers, links, locale }: Props = $props();

  const starboard = $derived(findBot("starboard", locale));
  const bots = $derived(BOTS_BY_LOCALE[locale]);
  const copy = $derived(STARBOARD_COPY[locale].hero);

  let hero = $state<"open" | "closing" | "closed" | "reopened">("open");
  let quipIndex = $state(0);
  let hops = $state(0);
  let statusTick = $state(0);
  let openButton = $state<HTMLButtonElement>();
  let closeTimer: ReturnType<typeof setTimeout> | undefined;

  const menuBots = $derived(
    bots.map((bot) => ({ bot, href: paths.bots[bot.slug], current: bot.slug === "starboard" })),
  );
  const status = $derived.by(() => {
    const lines = statusLines(servers, simulator.posts.length, simulator.stars, locale);
    return lines[statusTick % lines.length];
  });

  $effect(() => {
    const timer = setInterval(() => (statusTick += 1), 3600);
    return () => {
      clearInterval(timer);
      clearTimeout(closeTimer);
    };
  });

  function hide(event: MouseEvent) {
    const hadFocus = event.detail === 0;
    const close = () => {
      hero = "closed";
      if (hadFocus) tick().then(() => openButton?.focus());
    };
    clearTimeout(closeTimer);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return close();
    hero = "closing";
    closeTimer = setTimeout(close, 200);
  }

  function reopen() {
    clearTimeout(closeTimer);
    if (hero !== "open") hero = "reopened";
  }

  function poke() {
    hops += 1;
    quipIndex = nextQuip(quipIndex);
  }
</script>

<div
  class="relative flex flex-col min-h-[clamp(620px,84vh,740px)] overflow-hidden bg-ink bg-[radial-gradient(#4a4a45_1.2px,transparent_1.6px)] bg-size-[22px_22px] text-paper phone:pb-6"
>
  <MenuBar
    app={starboard.name}
    homeHref={paths.home}
    bots={menuBots}
    links={menuLinks(paths, locale)}
    {servers}
    {locale}
    languages={paths.languages}
  />

  {#if hero === "closed"}
    <div
      class="absolute top-[44%] left-1/2 z-[2] flex -translate-1/2 flex-col items-center gap-3 text-center phone:relative phone:top-auto! phone:left-auto! phone:mx-auto phone:my-10 phone:translate-none!"
    >
      <button
        bind:this={openButton}
        type="button"
        class="group flex cursor-pointer flex-col items-center gap-1.5 p-1.5 font-mono text-[13px] text-paper"
        onclick={reopen}
      >
        <Mascot logo={starboard.logo} colour={starboard.colour} width={100} blink />
        <span
          class="rounded-[5px] px-2 py-[2px] group-hover:bg-paper group-hover:text-ink group-focus-visible:bg-paper group-focus-visible:text-ink"
        >
          {copy.open(starboard.name)}
        </span>
      </button>
      <p class="max-w-[22em] font-mono text-[12.5px] leading-[1.6] text-fog">{copy.closed}</p>
    </div>
  {:else}
    <Window
      label={starboard.name}
      title="~/bots/{starboard.slug}"
      icon={starboard.logo}
      accent={starboard.colour}
      status="status: {status}"
      statusLive
      shadow="10px 10px 0 {starboard.colour}"
      closing={hero === "closing"}
      pop={hero === "reopened"}
      {locale}
      class="relative z-[5] mt-4 mr-[clamp(22px,2.8vw,40px)] mb-[116px] ml-[clamp(12px,2.2vw,32px)] flex flex-1 origin-bottom flex-col phone:mt-4 phone:mr-3.5 phone:mb-[26px] phone:ml-3"
      onminimise={hide}
      onclose={hide}
    >
      <div
        class="grid flex-1 grid-cols-[minmax(0,7fr)_minmax(0,4fr)] items-center gap-[clamp(20px,3vw,48px)] px-[clamp(20px,3.6vw,56px)] py-[clamp(20px,2.8vw,40px)] phone:grid-cols-[minmax(0,1fr)]"
      >
        <div class="min-w-0">
          <h1 class="font-display text-[clamp(40px,5vw,76px)] leading-[.9] font-extrabold tracking-[-.025em]">
            Libre<br />Starboard
          </h1>
          <p class="mt-[18px] max-w-[26em] text-[clamp(18px,1.5vw,21px)] leading-[1.4] font-semibold">
            {starboard.tagline}
          </p>
          <div class="mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-2.5 font-semibold">
            {#if links.addToDiscord}
              <a
                class="rounded-menu border-2 border-ink bg-starboard px-[18px] py-2.5 text-ink no-underline shadow-[4px_4px_0_#2c2c2a] transition-transform duration-[250ms] ease-[cubic-bezier(.3,1.7,.5,1)] hover:-translate-y-[3px]"
                href={links.addToDiscord}
              >
                {copy.addToDiscord}
              </a>
            {/if}
            <a class="rounded-menu border-2 border-ink px-4 py-2.5 text-ink no-underline" href={links.docs}>
              {copy.docs}
            </a>
            <a class="text-ink underline" href="#try">{copy.tryIt}</a>
            <a class="text-ink underline" href={paths.selfHosting}>{copy.runIt}</a>
            <a class="text-ink underline" href={links.github}>GitHub</a>
          </div>
        </div>
        <div class="flex min-w-0 flex-col items-center gap-2.5 phone:mx-auto phone:w-full phone:max-w-[220px]">
          <p
            aria-live="polite"
            class="relative min-h-[4.4em] self-stretch rounded-[14px] border-2 border-ink bg-[#fffdf6] px-3.5 py-2.5 text-[15px] leading-[1.4]"
          >
            {quip(quipIndex, simulator.counting, locale)}
            <span
              aria-hidden="true"
              class="absolute -bottom-[9px] left-1/2 -ml-[7px] h-3.5 w-3.5 rotate-45 border-r-2 border-b-2 border-ink bg-[#fffdf6]"
            ></span>
          </p>
          <button type="button" aria-label={copy.poke} class="w-[min(220px,70%)] cursor-pointer" onclick={poke}>
            <span class={["block origin-bottom", hops && (hops % 2 ? "hop-a" : "hop-b")]}>
              <Mascot
                logo={starboard.logo}
                colour={starboard.colour}
                outline="#2c2c2a"
                blink
                track
                class="block h-auto w-full"
              />
            </span>
            <span aria-hidden="true" class="mx-auto -mt-[14%] block h-3 w-[46%] rounded-[50%] bg-[#2c2c2a22]"></span>
          </button>
        </div>
      </div>
    </Window>
  {/if}

  <Dock>
    {#each bots as bot, i (bot.slug)}
      {#if bot.slug === starboard.slug}
        <DockItem label={copy.here(bot.name)} tip={copy.hereTip(bot.short)} current running onclick={reopen}>
          <Mascot logo={bot.logo} colour={bot.colour} width={54} blink blinkDelay={blinkDelay(i)} track class="block" />
        </DockItem>
      {:else}
        <DockItem
          label={copy.botPage(bot.name)}
          tip="{bot.short} · {BOT_STATES[locale][bot.state]}"
          href={paths.bots[bot.slug]}
        >
          <Mascot logo={bot.logo} colour={bot.colour} width={54} blink blinkDelay={blinkDelay(i)} track class="block" />
        </DockItem>
      {/if}
    {/each}
    <DockDivider />
    <DockItem label={copy.home(ORG.name)} tip={copy.homeTip(ORG.name)} href={paths.home}>
      <Mascot
        logo={ORG.logo}
        colour={ORG.colour}
        eyes="#232321"
        width={54}
        blink
        blinkDelay="3.1"
        track
        antenna
        class="block"
      />
    </DockItem>
  </Dock>
</div>

<style>
  .hop-a {
    animation: hop-a 0.7s both;
  }

  .hop-b {
    animation: hop-b 0.7s both;
  }

  @keyframes hop-a {
    0% {
      transform: none;
      animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
    }
    40% {
      transform: translateY(-34px) rotate(-7deg);
      animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4);
    }
    72% {
      transform: translateY(0) scale(1.06, 0.93);
      animation-timing-function: ease-out;
    }
    86% {
      transform: translateY(-5px) scale(0.99, 1.01);
      animation-timing-function: ease-in;
    }
    100% {
      transform: none;
    }
  }

  @keyframes hop-b {
    0% {
      transform: none;
      animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
    }
    40% {
      transform: translateY(-34px) rotate(7deg);
      animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.4);
    }
    72% {
      transform: translateY(0) scale(1.06, 0.93);
      animation-timing-function: ease-out;
    }
    86% {
      transform: translateY(-5px) scale(0.99, 1.01);
      animation-timing-function: ease-in;
    }
    100% {
      transform: none;
    }
  }
</style>
