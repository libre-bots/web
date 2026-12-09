<script lang="ts">
  import { Mascot, type Locale } from "@librebots/ui";
  import type { Paths } from "../../config";
  import type { Status } from "../../lib/roadmap/fields";
  import Bar from "./Bar.svelte";
  import {
    ALL_BOTS,
    BOARD_BOTS,
    openedFirst,
    prepareBoard,
    showBoard,
    tally,
    total,
    type BoardGroup,
    type Highlight,
    type ShownGroup,
  } from "./board";
  import { ROADMAP_COPY } from "./copy";
  import { boardView } from "./view-state.svelte";

  interface Props {
    board: BoardGroup[];
    paths: Paths;
    locale: Locale;
  }

  let { board, paths, locale }: Props = $props();

  const SEGMENTS: readonly (Status | null)[] = [null, "done", "building", "planned"];

  const copy = $derived(ROADMAP_COPY[locale].board);
  const statuses = $derived(ROADMAP_COPY[locale].statuses);
  const bots = $derived(BOARD_BOTS[locale]);
  // The features come from roadmap.yaml, which is written in English only.
  const featureLang = $derived(locale === "en" ? undefined : "en");
  const prepared = $derived(prepareBoard(board));
  const shown = $derived(showBoard(prepared, boardView, locale));
  const filtering = $derived(boardView.query.trim() !== "" || boardView.status !== null);
  const current = $derived(bots[boardView.bot]);
  const accent = $derived(current?.colour ?? "#a8a59a");
  const counts = $derived(
    tally(
      prepared.groups
        .filter((group) => !current || group.bot === boardView.bot)
        .flatMap((group) => group.rows.map((row) => row.status)),
    ),
  );

  function toggle(group: ShownGroup) {
    if (filtering) {
      boardView.shut = { ...boardView.shut, [group.key]: !boardView.shut[group.key] };
    } else {
      const opened = boardView.open ?? openedFirst(prepared, boardView.bot);
      boardView.open = { ...opened, [group.key]: !opened[group.key] };
    }
  }

  function colourOf(bot: number) {
    return bots[bot]?.colour ?? "#2c2c2a";
  }
</script>

{#snippet everyBot(size: number)}
  <svg viewBox="0 0 34 34" width={size} height={size} aria-hidden="true" class="flex-none">
    <circle cx="17" cy="17" r="4.6" fill="#b4b2a9" />
    <circle cx="28" cy="17" r="4.6" fill="#ef9f27" />
    <circle cx="22.5" cy="26.5" r="4.6" fill="#5dcaa5" />
    <circle cx="11.5" cy="26.5" r="4.6" fill="#f0997b" />
    <circle cx="6" cy="17" r="4.6" fill="#85b7eb" />
    <circle cx="11.5" cy="7.5" r="4.6" fill="#ed93b1" />
    <circle cx="22.5" cy="7.5" r="4.6" fill="#afa9ec" />
    <circle cx="17" cy="17" r="2" fill="#ceda84" />
  </svg>
{/snippet}

{#snippet marked([before, match, after]: Highlight)}
  {before}{#if match}<mark class="rounded-[3px] bg-[#fac775] text-inherit">{match}</mark>{/if}{after}
{/snippet}

{#snippet swatch(status: Status, colour: string, className: string)}
  <span
    aria-hidden="true"
    class={[
      "box-border rounded-[3px] border-2 border-ink",
      status === "planned" && "border-dashed",
      status === "building" && "stripes bg-paper",
      className,
    ]}
    style:background-color={status === "done" ? colour : undefined}
    style:background-image={status === "building"
      ? `repeating-linear-gradient(-45deg,${colour} 0 3px,transparent 3px 6px)`
      : undefined}
  ></span>
{/snippet}

<div class="overflow-hidden rounded-panel border-2 border-ink bg-paper" style:box-shadow="12px 12px 0 {accent}">
  <div
    class="flex h-[38px] items-center bg-ink bg-[repeating-linear-gradient(180deg,#f1efe824_0_2px,transparent_2px_5px)] px-3 font-mono text-xs font-semibold text-paper"
  >
    <span class="flex min-w-0 flex-1 justify-center">
      <span class="overflow-hidden rounded-control bg-ink px-3 py-[3px] text-ellipsis whitespace-nowrap">
        {copy.window(current?.name ?? copy.allBots)}
      </span>
    </span>
  </div>
  <div aria-hidden="true" class="flex h-[5px]">
    {#each current ? [current] : bots as bot (bot.slug)}
      <span class="flex-1" style:background={bot.colour}></span>
    {/each}
  </div>

  <div
    role="group"
    aria-label={copy.pickBot}
    class="flex flex-wrap gap-1 border-b-2 border-rule bg-shell px-[clamp(10px,1.6vw,16px)] py-2.5 phone:flex-nowrap phone:overflow-x-auto"
  >
    {#each [ALL_BOTS, ...bots.keys()] as index (index)}
      {@const bot = bots[index]}
      {@const pressed = boardView.bot === index}
      {@const hits = bot ? (shown.hitsByBot[index] ?? 0) : shown.hitsEverywhere}
      <button
        type="button"
        aria-pressed={pressed}
        aria-label="{bot?.name ?? copy.allBots}{filtering ? `, ${copy.matches(hits)}` : ''}"
        class={[
          "group relative flex w-[78px] cursor-pointer flex-col items-center gap-[3px] rounded-menu px-[2px] pt-2 pb-1.5 font-mono text-[11px] font-semibold phone:w-[68px] phone:flex-none",
          pressed ? "bg-ink text-paper" : "text-ink hover:bg-shell",
          filtering && !hits && "opacity-40",
        ]}
        onclick={() => boardView.pick(index)}
      >
        <span
          class="block transition-transform duration-[250ms] ease-[cubic-bezier(.3,1.7,.5,1)] group-hover:-translate-y-[3px] group-hover:-rotate-[5deg]"
        >
          {#if bot}
            <Mascot logo={bot.logo} colour={bot.colour} width={34} />
          {:else}
            {@render everyBot(34)}
          {/if}
        </span>
        <span class="whitespace-nowrap">{bot?.short ?? copy.all}</span>
        {#if filtering}
          <span
            class={[
              "absolute top-[3px] right-1 box-border min-w-[3ch] rounded-full border-[1.5px] border-ink px-1 text-center font-mono text-[10px] leading-[15px] font-semibold text-ink tabular-nums",
              hits ? "bg-[#fac775]" : "bg-paper",
            ]}
          >
            {hits}
          </span>
        {/if}
      </button>
    {/each}
  </div>

  <div class="flex flex-wrap items-center gap-2.5 border-b-2 border-dust px-[clamp(12px,2vw,20px)] py-3">
    <label
      class="flex flex-[1_1_280px] items-center gap-2 rounded-menu border-2 border-ink bg-[#fffdf6] px-3 py-[7px] font-mono text-[13px]"
    >
      <span aria-hidden="true">/</span>
      <input
        type="search"
        aria-label={copy.search}
        placeholder={copy.placeholder}
        value={boardView.query}
        oninput={(event) => boardView.search(event.currentTarget.value)}
        class="min-w-0 flex-1 bg-transparent text-ink outline-offset-4"
      />
    </label>
    <div
      role="group"
      aria-label={copy.status}
      class="flex flex-[0_1_auto] rounded-menu border-2 border-ink bg-paper p-[3px] text-[12.5px] font-semibold phone:flex-[1_1_100%]"
    >
      {#each SEGMENTS as status (status ?? "all")}
        {@const pressed = boardView.status === status}
        <button
          type="button"
          aria-pressed={pressed}
          class={[
            "flex cursor-pointer items-center gap-1.5 rounded-[7px] px-[9px] py-[5px] whitespace-nowrap phone:flex-1 phone:justify-center phone:gap-1 phone:px-[2px]",
            pressed ? "bg-ink text-paper" : "text-ink hover:bg-shell",
          ]}
          onclick={() => boardView.filter(status)}
        >
          {#if status}
            <span
              aria-hidden="true"
              class={[
                "box-border h-2.5 w-2.5 rounded-[3px] border-[1.5px] border-current phone:hidden",
                status === "planned" && "border-dashed",
                status === "done" && "bg-current",
                status === "building" &&
                  "stripes bg-[repeating-linear-gradient(-45deg,currentColor_0_2px,transparent_2px_4px)]",
              ]}
            ></span>
          {/if}
          {copy.segments[status ?? "all"]}
          <span class="inline-block min-w-[3ch] text-left font-mono text-[11.5px] font-semibold tabular-nums">
            {status ? shown.statusCounts[status] : total(shown.statusCounts)}
          </span>
        </button>
      {/each}
    </div>
  </div>

  <div
    class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-x-[clamp(24px,3vw,48px)] gap-y-4 border-b-2 border-ink px-[clamp(14px,2vw,22px)] py-[clamp(16px,2vw,22px)] phone:grid-cols-[minmax(0,1fr)]"
  >
    <div class="flex min-w-0 items-center gap-4">
      {#if current}
        <Mascot logo={current.logo} colour={current.colour} width={64} blink track={current.page} class="flex-none" />
      {:else}
        {@render everyBot(64)}
      {/if}
      <div class="min-w-0">
        <h3
          aria-live="polite"
          class="font-display text-[clamp(20px,2vw,28px)] leading-[1.05] font-extrabold tracking-[-.01em] wrap-anywhere"
        >
          {current?.name ?? copy.allBots}
        </h3>
        <p class="mt-1.5 text-[15px] leading-[1.4] text-line">
          {current?.tagline ?? copy.allTagline}
        </p>
      </div>
    </div>
    <div class="min-w-0">
      <Bar tally={counts} colour={current?.colour ?? "#2c2c2a"} class="h-4" />
      <p class="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 font-mono text-[12.5px] tabular-nums">
        <span><b>{counts.done}</b> {statuses.done}</span>
        <span><b>{counts.building}</b> {statuses.building}</span>
        <span><b>{counts.planned}</b> {statuses.planned}</span>
        <span class="flex-1"></span>
        <span class="flex gap-3.5 font-sans text-[13.5px] font-semibold">
          {#if current && current.slug !== "every"}
            <a class="text-ink underline" href={paths.bots[current.slug]}>{copy.botPage(current.short)}</a>
            <a class="text-ink underline" href={paths.botDocs[current.slug] ?? paths.docs}>{copy.docs}</a>
          {:else}
            <a class="text-ink underline" href={paths.docs}>{copy.docs}</a>
          {/if}
        </span>
      </p>
    </div>
  </div>

  <ul>
    {#each shown.groups as group (group.key)}
      {@const colour = colourOf(group.bot)}
      <li class="border-b-[1.5px] border-dust">
        <button
          type="button"
          aria-expanded={group.open}
          class="flex w-full cursor-pointer items-center gap-3 px-[clamp(14px,2vw,22px)] py-[11px] text-left text-ink hover:bg-shell"
          onclick={() => toggle(group)}
        >
          <svg
            viewBox="0 0 12 12"
            width="12"
            height="12"
            aria-hidden="true"
            class="flex-none transition-transform duration-200"
            class:rotate-90={group.open}
          >
            <path
              d="M4 2l4 4-4 4"
              fill="none"
              stroke="#2c2c2a"
              stroke-width="2.2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
          {#if !current}
            {@const bot = bots[group.bot]}
            {#if bot}
              <Mascot logo={bot.logo} colour={bot.colour} width={20} class="flex-none" />
            {/if}
          {/if}
          <b lang={featureLang} class="min-w-0 flex-1 text-[15.5px]">{group.name}</b>
          <Bar tally={group.tally} {colour} small class="w-[120px] flex-none phone:hidden" />
          <span class="w-[9ch] flex-none text-right font-mono text-xs text-ash tabular-nums">{group.count}</span>
        </button>
        {#if group.open}
          <ul class="opening pr-[clamp(14px,2vw,22px)] pb-2.5 pl-[46px] phone:pl-3.5">
            {#each group.rows as row, i (i)}
              <li
                class="grid grid-cols-[12px_minmax(0,1fr)_auto] items-start gap-3 border-t-[1.5px] border-dashed border-dust py-[9px]"
              >
                {@render swatch(row.status, colour, "mt-1 h-3 w-3")}
                <div lang={featureLang} class="min-w-0">
                  <b class="text-[15px] leading-[1.35]">{@render marked(row.name)}</b>
                  <p class="mt-[3px] text-sm leading-[1.45] text-ash">{@render marked(row.description)}</p>
                </div>
                <span
                  class={[
                    "mt-px box-border rounded-full border-[1.5px] border-ink text-center font-mono text-[10.5px] leading-[18px] font-semibold whitespace-nowrap",
                    locale === "de" ? "w-[10ch]" : "w-[9ch]",
                    row.status === "planned" && "border-dashed",
                    row.status === "building" && "bg-shell",
                  ]}
                  style:background-color={row.status === "done" ? colour : undefined}
                >
                  {statuses[row.status]}
                </span>
              </li>
            {/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>

  {#if shown.empty}
    <div class="px-5 py-10 text-center font-mono text-[13.5px] leading-[1.6] text-ash">
      <p>{shown.empty.text}</p>
      <p class="mt-3 flex flex-wrap justify-center gap-x-[18px] gap-y-2 font-sans text-sm font-semibold">
        {#if shown.empty.elsewhere}
          <button
            type="button"
            class="cursor-pointer rounded-full border-2 border-ink bg-ink px-3.5 py-1.5 text-paper"
            onclick={() => boardView.pick(ALL_BOTS)}
          >
            {copy.showAll}
          </button>
        {/if}
        <a class="self-center text-ink underline" href="#suggest">{copy.suggest}</a>
      </p>
    </div>
  {/if}
  {#if shown.more}
    <div class="p-3.5 text-center">
      <button
        type="button"
        class="cursor-pointer rounded-full border-2 border-ink bg-ink px-4 py-2 text-sm font-semibold text-paper"
        onclick={() => (boardView.more += 1)}
      >
        {shown.more}
      </button>
    </div>
  {/if}
  <div
    class="flex justify-between gap-2.5 border-t-2 border-rule bg-shell px-3.5 py-[5px] font-mono text-[11.5px] text-ash"
  >
    <span aria-live="polite" class="min-w-0 overflow-hidden text-ellipsis whitespace-nowrap">{shown.foot}</span>
  </div>
</div>

<style>
  .opening {
    animation: opening 0.3s cubic-bezier(0.3, 1.4, 0.5, 1) both;
  }

  @keyframes opening {
    from {
      transform: translateY(-6px);
      opacity: 0;
    }
  }
</style>
