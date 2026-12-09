<script lang="ts">
  import { Mascot, findBot, type Locale } from "@librebots/ui";
  import { tick } from "svelte";
  import Chips from "./Chips.svelte";
  import { AVATARS, CHANNELS, CHANNEL_NAMES, SCENES, channelBot } from "./content";
  import { HOME_COPY } from "./copy";
  import { desktop } from "./desktop-state.svelte";
  import Gif from "./Gif.svelte";
  import {
    COUNTING,
    MESSAGES,
    VISITOR,
    boardPosts,
    countedStars,
    shownCount,
    visitorReacted,
    type MessageId,
  } from "./starboard-demo";

  let { locale }: { locale: Locale } = $props();

  const starboard = findBot("starboard");
  const copy = $derived(HOME_COPY[locale].server);
  const demo = $derived(HOME_COPY[locale].demo);
  const channels = $derived(CHANNEL_NAMES[locale]);
  const owner = $derived(findBot(channelBot(desktop.channel), locale));
  const script = $derived(owner.slug === "starboard" ? [] : SCENES[locale][owner.slug]);
  const scene = $derived(script.slice(0, desktop.still ? script.length : Math.min(desktop.sceneStep, script.length)));
  const typing = $derived(script.length > 0 && !desktop.still && desktop.sceneStep > script.length);
  const posts = $derived(boardPosts(desktop.board));

  let feed = $state<HTMLElement>();

  function nameOf(who: string) {
    return who === VISITOR ? demo.you : who;
  }

  async function jumpToMessage(id: MessageId) {
    desktop.pickChannel("general");
    await tick();
    const row = feed?.querySelector(`[data-message="${id}"]`);
    if (!feed || !row) return;
    feed.scrollTop += row.getBoundingClientRect().top - feed.getBoundingClientRect().top;
  }
</script>

{#snippet avatar(who: string, colour: string)}
  <span
    aria-hidden="true"
    class="grid h-8 w-8 flex-none place-items-center rounded-full font-sans text-[13px] font-bold text-ink"
    style:background={colour}
  >
    {who.charAt(0).toUpperCase()}
  </span>
{/snippet}

{#snippet star(size: number)}
  <svg viewBox="0 0 1024 1024" width={size} height={size} aria-hidden="true">
    <path d={starboard.logo.body} fill={starboard.colour} />
  </svg>
{/snippet}

{#snippet appBadge(name: string, colour: string)}
  <div class="flex items-center gap-[7px]">
    <b class="text-sm text-paper">{name}</b>
    <span class="rounded-sm px-[5px] font-mono text-[10px] leading-4 font-semibold text-ink" style:background={colour}>
      APP
    </span>
  </div>
{/snippet}

<div class="grid grid-cols-[142px_minmax(0,1fr)] bg-coal phone:grid-cols-[minmax(0,1fr)]">
  <nav
    aria-label={copy.channels}
    class="flex flex-col gap-px border-r-[1.5px] border-line bg-soot px-1.5 py-2 phone:flex-row phone:flex-wrap phone:border-r-0 phone:border-b-[1.5px]"
  >
    <span class="px-2 pt-[2px] pb-1.5 font-mono text-[11px] font-semibold text-fog">{copy.name}</span>
    {#each CHANNELS as [channel, bot] (channel)}
      {@const on = channel === desktop.channel}
      {@const unread = !on && desktop.unread.includes(channel)}
      <button
        type="button"
        aria-pressed={on}
        aria-label={unread ? copy.unread(channels[channel]) : undefined}
        class={[
          "relative flex cursor-pointer items-center gap-[7px] rounded-control px-2 py-1 text-left font-mono text-[12.5px] font-semibold whitespace-nowrap",
          on ? "bg-line text-paper" : unread ? "text-paper" : "text-fog",
        ]}
        onclick={() => desktop.pickChannel(channel)}
      >
        {#if unread}
          <span aria-hidden="true" class="absolute top-1/2 -left-1.5 h-2 w-1 -translate-y-1/2 rounded-r-full bg-paper"
          ></span>
        {/if}
        <span aria-hidden="true" class="h-[7px] w-[7px] flex-none rounded-[2px]" style:background={findBot(bot).colour}
        ></span>
        # {channels[channel]}
      </button>
    {/each}
  </nav>
  <div class="flex min-w-0 flex-col">
    <div
      class="flex items-center gap-2 border-b-[1.5px] border-line px-3 py-[7px] font-mono text-[13px] font-semibold text-paper"
    >
      <span># {channels[desktop.channel]}</span>
      <span
        class="rounded-full px-[7px] font-mono text-[10.5px] leading-[18px] font-semibold whitespace-nowrap text-ink"
        style:background={owner.colour}
      >
        {owner.slug === "starboard" ? copy.tryIt : copy.preview}
      </span>
      <span class="flex-1"></span>
      <span class="text-[11px] font-normal whitespace-nowrap text-fog phone:hidden">{owner.name}</span>
    </div>
    <div bind:this={feed} class="h-[408px] overflow-y-auto">
      {#if desktop.channel === "general"}
        <div class="py-1">
          {#each MESSAGES as message (message.id)}
            {@const reacted = {
              star: visitorReacted(desktop.board, message.id, "star"),
              minus: visitorReacted(desktop.board, message.id, "minus"),
            }}
            {@const stars = shownCount(desktop.board, message, "star")}
            {@const minuses = shownCount(desktop.board, message, "minus")}
            <div class="flex gap-2.5 px-3 py-1.5" data-message={message.id}>
              {@render avatar(nameOf(message.who), message.avatar)}
              <div class="min-w-0 flex-1">
                <div class="flex items-baseline gap-2">
                  <b class="text-sm text-paper">{nameOf(message.who)}</b>
                  <span class="font-mono text-[11px] text-fog">{message.time}</span>
                </div>
                <p class="mt-px text-sm leading-[1.4] text-sand">{demo.messages[message.id]}</p>
                {#if message.gif}<Gif />{/if}
                <div class="mt-[5px] flex gap-1.5">
                  <button
                    type="button"
                    aria-pressed={reacted.star}
                    aria-label={copy.star(stars)}
                    class="flex cursor-pointer items-center gap-[5px] rounded-lg border-[1.5px] px-[9px] py-px font-mono text-xs font-semibold text-paper hover:border-sand!"
                    style:border-color={reacted.star ? "#ef9f27" : "#4a4945"}
                    style:background={reacted.star ? "#4a3a1e" : "#2c2c2a"}
                    onclick={() => desktop.react(message.id, "star")}
                  >
                    {@render star(15)}{stars}
                  </button>
                  <button
                    type="button"
                    aria-pressed={reacted.minus}
                    aria-label={copy.minus(minuses)}
                    class="flex cursor-pointer items-center gap-[5px] rounded-lg border-[1.5px] px-[9px] py-px font-mono text-xs font-semibold text-paper hover:border-sand!"
                    style:border-color={reacted.minus ? "#f0997b" : "#4a4945"}
                    style:background={reacted.minus ? "#4a2f27" : "#2c2c2a"}
                    onclick={() => desktop.react(message.id, "minus")}
                  >
                    <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
                      <circle cx="10" cy="10" r="9" fill="#f0997b" />
                      <rect x="5" y="8.5" width="10" height="3" rx="1.5" fill="#2c2c2a" />
                    </svg>{minuses}
                  </button>
                </div>
                {#if message.who === VISITOR && desktop.ownReactionNote}
                  <p class="mt-[5px] font-mono text-[11.5px] leading-normal text-starboard">
                    {copy.ownReactions}
                  </p>
                {/if}
              </div>
            </div>
          {/each}
        </div>
      {:else if desktop.channel === "starboard"}
        <div class="px-3 pt-2.5 pb-1">
          {#if !posts.length}
            <p class="mt-10 text-center font-mono text-[13px] leading-[1.6] text-fog">
              {copy.emptyBoard}<br />{copy.emptyBoardHint(channels.general, COUNTING.required)}
            </p>
          {/if}
          {#each posts as message (message.id)}
            <div class="mb-3 flex animate-pin gap-2.5">
              <Mascot logo={starboard.logo} colour={starboard.colour} width={32} class="flex-none" />
              <div class="min-w-0 flex-1">
                {@render appBadge(starboard.name, starboard.colour)}
                <div class="mt-[5px] rounded-control border-l-4 border-l-starboard bg-ink px-[11px] py-2">
                  <div class="flex items-center gap-1.5 font-mono text-xs font-semibold text-paper">
                    {@render star(15)}{countedStars(desktop.board, message)} · #{channels.general} · {nameOf(
                      message.who,
                    )}
                  </div>
                  <p class="mt-[5px] text-sm leading-[1.4] text-sand">{demo.messages[message.id]}</p>
                  {#if message.gif}<Gif />{/if}
                  <button
                    type="button"
                    class="mt-1.5 cursor-pointer font-sans text-[12.5px] font-semibold text-welcome underline"
                    onclick={() => jumpToMessage(message.id)}
                  >
                    {copy.jump}
                  </button>
                </div>
              </div>
            </div>
          {/each}
        </div>
      {:else}
        <div role="log" class="flex h-full flex-col justify-end overflow-hidden py-1.5">
          {#each scene as line, i (`${desktop.channel}-${i}`)}
            <div class="flex animate-pin gap-2.5 px-3 py-[5px]">
              {#if line.kind === "user"}
                {@render avatar(line.who, AVATARS[line.who] ?? "#d9d6cc")}
                <div class="min-w-0 flex-1">
                  <b class="text-sm text-paper">{line.who}</b>
                  <p class="mt-px text-sm leading-[1.4] text-sand">{line.text}</p>
                </div>
              {:else if line.kind === "bot"}
                <Mascot logo={owner.logo} colour={owner.colour} width={32} class="flex-none" />
                <div class="min-w-0 flex-1">
                  {@render appBadge(owner.name, owner.colour)}
                  <div class="mt-1 rounded-control border-l-4 bg-ink px-2.5 py-[7px]" style:border-color={owner.colour}>
                    <b class="text-[13.5px] text-paper">{line.title}</b>
                    {#if line.text}
                      <span class="mt-[2px] block text-[13.5px] leading-[1.4] text-sand">{line.text}</span>
                    {/if}
                    {#if line.buttons.length}
                      <Chips labels={line.buttons} colour={owner.colour} class="mt-[7px]" />
                    {/if}
                  </div>
                </div>
              {:else}
                <span
                  aria-hidden="true"
                  class="w-8 flex-none text-center font-mono text-sm font-semibold"
                  style:color={owner.colour}
                >
                  →
                </span>
                <p class="flex-1 font-mono text-xs leading-[1.6] text-fog">{line.text}</p>
              {/if}
            </div>
          {/each}
          {#if typing}
            <p class="mt-1 pr-3 pl-[54px] font-mono text-[11.5px] text-stone"><span class="animate-cursor">…</span></p>
          {/if}
        </div>
      {/if}
    </div>
    <p class="border-t-[1.5px] border-line px-3 py-1.5 font-mono text-[11px] leading-normal text-fog">
      {owner.slug === "starboard" ? copy.starboardFoot : copy.previewFoot(owner.name)}
    </p>
  </div>
</div>
