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
    type Locale,
  } from "@librebots/ui";
  import { tick } from "svelte";
  import { menuLinks, type Paths } from "../../config";
  import Bar from "./Bar.svelte";
  import { BOARD_BOTS, total, updateLines, type Tally } from "./board";
  import { ROADMAP_COPY } from "./copy";
  import { boardView } from "./view-state.svelte";

  interface Props {
    paths: Paths;
    servers: string;
    counts: Tally[];
    locale: Locale;
  }

  let { paths, servers, counts, locale }: Props = $props();

  let hero = $state<"open" | "closing" | "closed" | "reopened">("open");
  let update = $state<"start" | "checking" | number>("start");
  let checks = $state(0);
  let openButton = $state<HTMLButtonElement>();
  let closeTimer: ReturnType<typeof setTimeout> | undefined;
  let checkTimer: ReturnType<typeof setTimeout> | undefined;

  const copy = $derived(ROADMAP_COPY[locale].hero);
  const statuses = $derived(ROADMAP_COPY[locale].statuses);
  const bots = $derived(BOTS_BY_LOCALE[locale]);
  const boardBots = $derived(BOARD_BOTS[locale]);
  const menuBots = $derived(bots.map((bot) => ({ bot, href: paths.bots[bot.slug] })));
  const all = $derived(
    counts.reduce(
      (sum, count) => ({
        planned: sum.planned + count.planned,
        building: sum.building + count.building,
        done: sum.done + count.done,
      }),
      { planned: 0, building: 0, done: 0 },
    ),
  );
  const lines = $derived(updateLines(counts, locale));
  const accent = $derived(boardBots[boardView.bot]?.colour ?? "#a8a59a");
  const status = $derived(
    update === "start"
      ? copy.summary(all.done, all.building, all.planned)
      : update === "checking"
        ? copy.checking
        : lines[update % lines.length],
  );

  $effect(() => () => {
    clearTimeout(closeTimer);
    clearTimeout(checkTimer);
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

  function check() {
    clearTimeout(checkTimer);
    update = "checking";
    const delay = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 900;
    checkTimer = setTimeout(() => {
      update = checks;
      checks += 1;
    }, delay);
  }
</script>

{#snippet legend(label: string, swatch: string)}
  <span class="flex items-center gap-1.5">
    <span class={["box-content h-2.5 w-3.5 rounded-[3px] border-[1.5px] border-ink", swatch]}></span>
    {label}
  </span>
{/snippet}

<div
  class="relative flex flex-col min-h-[clamp(660px,88vh,700px)] overflow-hidden bg-ink bg-[radial-gradient(#4a4a45_1.2px,transparent_1.6px)] bg-size-[22px_22px] text-paper phone:pb-6"
>
  <MenuBar
    app={copy.app}
    homeHref={paths.home}
    bots={menuBots}
    links={menuLinks(paths, locale, "roadmap")}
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
        <Mascot logo={ORG.logo} colour={ORG.colour} width={82} height={100} blink antenna />
        <span
          class="rounded-[5px] px-2 py-[2px] group-hover:bg-paper group-hover:text-ink group-focus-visible:bg-paper group-focus-visible:text-ink"
        >
          {copy.open}
        </span>
      </button>
    </div>
  {:else}
    <Window
      label={copy.window}
      title={copy.window}
      icon={ORG.logo}
      accent="#d9d6cc"
      status="status: {status}"
      statusLive
      shadow="10px 10px 0 {accent}"
      closing={hero === "closing"}
      pop={hero === "reopened"}
      {locale}
      class="relative z-[5] mt-4 mr-[clamp(22px,2.8vw,40px)] mb-[116px] ml-[clamp(12px,2.2vw,32px)] flex flex-1 origin-bottom flex-col phone:mt-4 phone:mr-3.5 phone:mb-[26px] phone:ml-3"
      onminimise={hide}
      onclose={hide}
    >
      {#snippet statusEnd()}
        <button
          type="button"
          class="flex-none cursor-pointer rounded-control border-[1.5px] border-stone px-2 py-px text-ink"
          onclick={check}
        >
          {copy.check}
        </button>
      {/snippet}
      <div aria-hidden="true" class="flex h-[5px] flex-none">
        {#each boardBots as bot (bot.slug)}
          <span class="flex-1" style:background={bot.colour}></span>
        {/each}
      </div>
      <div
        class="grid flex-1 grid-cols-[minmax(0,5fr)_minmax(0,8fr)] items-center gap-[clamp(20px,3vw,48px)] px-[clamp(18px,3vw,44px)] py-[clamp(18px,2.2vw,30px)] phone:grid-cols-[minmax(0,1fr)]"
      >
        <div class="min-w-0">
          <p class="font-mono text-[13px] text-stone">{copy.kicker}</p>
          <h1 class="mt-2.5 font-display text-[clamp(40px,4.8vw,72px)] leading-[.9] font-extrabold tracking-[-.025em]">
            {copy.heading}
          </h1>
          <p class="mt-[18px] max-w-[22em] text-[clamp(18px,1.45vw,21px)] leading-[1.4] font-semibold">
            {ROADMAP_COPY[locale].page.description}
          </p>
          <div class="mt-5 flex flex-wrap items-center gap-x-3.5 gap-y-2.5 font-semibold">
            <a
              class="rounded-menu border-2 border-ink bg-ink px-[18px] py-2.5 text-paper no-underline transition-transform duration-[250ms] ease-[cubic-bezier(.3,1.7,.5,1)] hover:-translate-y-[3px]"
              style:box-shadow="4px 4px 0 {accent}"
              href="#board"
            >
              {copy.browse}
            </a>
            <a class="rounded-menu border-2 border-ink px-4 py-2.5 text-ink no-underline" href="#suggest">
              {copy.suggest}
            </a>
            <a class="text-ink underline" href={paths.docs}>{copy.docs}</a>
          </div>
        </div>
        <div class="min-w-0">
          <div
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-2.5 pb-2 font-mono text-[11.5px] text-ash"
          >
            <span>{copy.features(total(all))}</span>
            <span aria-hidden="true" class="flex gap-3.5">
              {@render legend(statuses.done, "bg-ink")}
              {@render legend(
                statuses.building,
                "stripes bg-paper bg-[repeating-linear-gradient(-45deg,#2c2c2a_0_3px,transparent_3px_6px)]",
              )}
              {@render legend(
                statuses.planned,
                "bg-shell bg-[radial-gradient(#2c2c2a88_1px,transparent_1.5px)] bg-size-[5px_5px]",
              )}
            </span>
          </div>
          <ul class="grid gap-px">
            {#each boardBots as bot, i (bot.slug)}
              {@const count = counts[i] ?? { planned: 0, building: 0, done: 0 }}
              <li>
                <a
                  class={[
                    "grid grid-cols-[36px_minmax(0,1fr)_minmax(0,1.35fr)_11ch] items-center leading-[normal] gap-x-3.5 gap-y-1.5 rounded-menu px-2.5 py-[5px] text-ink no-underline hover:bg-shell phone:grid-cols-[34px_minmax(0,1fr)_auto]",
                    boardView.bot === i && "bg-shell",
                  ]}
                  href="#board"
                  aria-label={copy.row(bot.name, count.done, count.building, count.planned)}
                  onclick={() => boardView.pick(i)}
                >
                  <Mascot
                    logo={bot.logo}
                    colour={bot.colour}
                    width={36}
                    blink
                    blinkDelay={blinkDelay(i)}
                    track={bot.page}
                  />
                  <span class="flex min-w-0 flex-col">
                    <b class="overflow-hidden text-[15px] text-ellipsis whitespace-nowrap">{bot.name}</b>
                    <span class="font-mono text-[11px] text-stone">{bot.state}</span>
                  </span>
                  <Bar tally={count} colour={bot.colour} class="h-3 phone:col-[2/-1] phone:row-2" />
                  <span class="text-right font-mono text-xs font-semibold whitespace-nowrap tabular-nums">
                    {count.done} · {count.building} · {count.planned}
                  </span>
                </a>
              </li>
            {/each}
          </ul>
        </div>
      </div>
    </Window>
  {/if}

  <Dock>
    {#each bots as bot, i (bot.slug)}
      <DockItem
        label={copy.botPage(bot.name)}
        tip="{bot.short} · {BOT_STATES[locale][bot.state]}"
        href={paths.bots[bot.slug]}
      >
        <Mascot logo={bot.logo} colour={bot.colour} width={54} blink blinkDelay={blinkDelay(i)} track class="block" />
      </DockItem>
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
