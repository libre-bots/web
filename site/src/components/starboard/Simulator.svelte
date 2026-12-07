<script lang="ts">
  import { Mascot, ORG, findBot } from "@librebots/ui";
  import { removalCount, type Emoji } from "../../lib/starboard-counting";
  import {
    AVATARS,
    EMOJIS,
    MESSAGES,
    VISITOR,
    lowerRemoval,
    lowerRequired,
    postCount,
    raiseRemoval,
    raiseRequired,
    toggleEmoji,
    type SimulatorMessage,
  } from "./simulator";
  import { simulator } from "./simulator-state.svelte";

  const starboard = findBot("starboard");
  const AMBER = starboard.colour;
  const EMOJI_LABELS: Record<Emoji, string> = {
    star: "Star counts",
    gg: "The server's own gg emoji counts",
    minus: "Minus counts against",
  };

  let root = $state<HTMLElement>();
  const crowding = $derived(simulator.crowdStep !== null);

  $effect(() => {
    const section = root?.closest<HTMLElement>("#try");
    if (!section) return;
    const wake = () => simulator.wake();
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) wake();
      },
      { threshold: 0.3 },
    );
    observer.observe(section);
    section.addEventListener("pointerenter", wake);
    return () => {
      observer.disconnect();
      section.removeEventListener("pointerenter", wake);
    };
  });

  $effect(() => {
    if (!crowding) return;
    const timer = setInterval(() => simulator.playCrowd(), 2300);
    return () => clearInterval(timer);
  });
</script>

{#snippet emojiIcon(emoji: Emoji, size: number)}
  {#if emoji === "star"}
    <svg viewBox="0 0 1024 1024" width={size} height={size} aria-hidden="true">
      <path d={starboard.logo.body} fill={AMBER} />
    </svg>
  {:else if emoji === "gg"}
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
      <rect x="1" y="1" width="18" height="18" rx="5" fill="#afa9ec" />
      <text
        x="10"
        y="13.6"
        text-anchor="middle"
        font-family="Figtree Variable,Figtree,sans-serif"
        font-weight="800"
        font-size="9.5"
        fill="#2c2c2a"
      >
        gg
      </text>
    </svg>
  {:else}
    <svg viewBox="0 0 20 20" width={size} height={size} aria-hidden="true">
      <circle cx="10" cy="10" r="9" fill="#f0997b" />
      <rect x="5" y="8.5" width="10" height="3" rx="1.5" fill="#2c2c2a" />
    </svg>
  {/if}
{/snippet}

{#snippet avatar(who: string, size: "small" | "large")}
  <span
    aria-hidden="true"
    class={[
      "grid flex-none place-items-center rounded-full font-sans font-bold text-ink",
      size === "small" ? "h-[34px] w-[34px] text-[13px]" : "h-10 w-10 text-sm",
    ]}
    style:background={AVATARS[who]}
  >
    {who.charAt(0).toUpperCase()}
  </span>
{/snippet}

{#snippet text(message: SimulatorMessage)}
  {#if message.mention}
    <span class="mr-1 rounded-sm bg-[#85b7eb2e] px-[3px] font-semibold text-[#b9d3f1]">{message.mention}</span>
  {/if}{message.text}
{/snippet}

{#snippet gif(wide: boolean)}
  <div
    class={[
      "relative overflow-hidden rounded-lg bg-giveaways",
      wide ? "col-span-full mt-1 h-24" : "mt-1.5 h-[82px] w-[150px]",
    ]}
  >
    <span class="absolute top-1.5 left-1.5 rounded-sm bg-ink px-[5px] font-mono text-[10px] font-semibold text-paper">
      GIF
    </span>
    <span
      aria-hidden="true"
      class={[
        "absolute h-[5px] rounded-[50%] bg-[#2c2c2a44]",
        wide ? "bottom-[7px] left-1/2 -ml-[18px] w-9" : "bottom-1.5 left-[58px] w-[34px]",
      ]}
    ></span>
    <svg
      class={["absolute animate-hop", wide ? "bottom-2.5 left-1/2 -ml-[21px]" : "bottom-[9px] left-14"]}
      viewBox={ORG.logo.viewBox}
      width={wide ? 42 : 38}
      height={wide ? 51 : 46}
      aria-hidden="true"
    >
      <path d={ORG.logo.body} fill="#2c2c2a" />
      <path d={ORG.logo.eyes} fill="#ed93b1" />
    </svg>
  </div>
{/snippet}

{#snippet stepper(value: number, labels: [string, string], down: () => void, up: () => void)}
  <span class="flex items-center overflow-hidden rounded-control bg-night">
    <button
      type="button"
      aria-label={labels[0]}
      class="h-[26px] w-7 cursor-pointer bg-ash font-sans text-[15px] font-semibold text-paper hover:brightness-[1.18]"
      onclick={down}
    >
      −
    </button>
    <span aria-live="polite" class="w-[3.5ch] text-center font-mono text-[13px] font-semibold tabular-nums">
      {value}
    </span>
    <button
      type="button"
      aria-label={labels[1]}
      class="h-[26px] w-7 cursor-pointer bg-ash font-sans text-[15px] font-semibold text-paper hover:brightness-[1.18]"
      onclick={up}
    >
      +
    </button>
  </span>
{/snippet}

<div
  bind:this={root}
  class="overflow-hidden rounded-panel border-2 border-ink bg-coal text-sand shadow-[12px_12px_0_var(--color-starboard)]"
>
  <div
    class="flex h-[38px] items-center bg-ink px-3 font-mono text-xs font-semibold text-paper"
    style:background-image="repeating-linear-gradient(180deg,#f1efe824 0 2px,transparent 2px 5px)"
  >
    <span class="flex-1 text-center"><span class="rounded-control bg-ink px-3 py-[3px]">your-server</span></span>
  </div>
  <div class="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] phone:grid-cols-[minmax(0,1fr)]">
    <div class="min-w-0 border-r-[1.5px] border-line phone:border-r-0 phone:border-b-[1.5px]">
      <div class="border-b-[1.5px] border-line px-3 py-[9px] font-mono text-[12.5px] font-semibold text-paper">
        # general
      </div>
      <div class="h-[430px] overflow-y-auto py-1 phone:h-[340px]">
        {#each MESSAGES as message (message.id)}
          {@const reactions = simulator.board.reactions[message.id]}
          <div class="flex gap-2.5 px-3 py-2">
            {@render avatar(message.who, "small")}
            <div class="min-w-0 flex-1">
              {#if message.reply}
                <div
                  class="mb-[2px] -ml-[2px] flex items-center gap-1.5 overflow-hidden text-[12.5px] whitespace-nowrap text-fog"
                >
                  <span
                    aria-hidden="true"
                    class="mt-1.5 box-content h-[7px] w-4 flex-none rounded-tl-[6px] border-t-2 border-l-2 border-stone"
                  ></span>
                  <b class="text-sand">{message.reply.who}</b>
                  <span class="overflow-hidden text-ellipsis">{message.reply.text}</span>
                </div>
              {/if}
              <div class="flex items-baseline gap-[7px]">
                <b class="text-sm text-paper">{message.who}</b>
                <span class="font-mono text-[11px] text-fog">{message.time}</span>
              </div>
              <p class="mt-[2px] text-sm leading-[1.42] text-sand">{@render text(message)}</p>
              {#if message.gif}{@render gif(false)}{/if}
              <div class="mt-1.5 flex flex-wrap gap-1.5">
                {#each EMOJIS as emoji (emoji)}
                  {@const people = reactions[emoji].length}
                  {@const mine = reactions[emoji].includes(VISITOR)}
                  <button
                    type="button"
                    aria-pressed={mine}
                    aria-label="{emoji} reaction, {people}"
                    class="flex cursor-pointer items-center gap-[5px] rounded-lg border-[1.5px] px-[9px] py-px font-mono text-xs font-semibold text-paper hover:border-sand!"
                    style:border-style={mine || people ? "solid" : "dashed"}
                    style:border-color={mine ? AMBER : "#5f5e5a"}
                    style:background={mine ? "#4a3a1e" : "#2c2c2a"}
                    style:opacity={simulator.counting[emoji] ? 1 : 0.7}
                    onclick={() => simulator.react(message.id, emoji)}
                  >
                    {@render emojiIcon(emoji, 15)}
                    <span class="inline-block min-w-[1.2ch] tabular-nums">{people || ""}</span>
                  </button>
                {/each}
              </div>
            </div>
          </div>
        {/each}
      </div>
    </div>
    <div class="min-w-0">
      <div
        class="flex items-center gap-2 border-b-[1.5px] border-line px-3 py-[9px] font-mono text-[12.5px] font-semibold text-paper"
      >
        <span># starboard</span>
        <span class="flex-1"></span>
        <span class="text-[11px] font-normal text-fog">
          {simulator.posts.length === 1 ? "1 post" : `${simulator.posts.length} posts`}
        </span>
      </div>
      <div aria-live="polite" class="flex h-[430px] flex-col-reverse overflow-y-auto phone:h-[340px]">
        <div class="py-1">
          {#if !simulator.posts.length}
            <p class="mx-5 mt-14 text-center font-mono text-[13px] leading-[1.6] text-fog">
              Nothing here yet. Get a message to {simulator.counting.required}.
            </p>
          {/if}
          {#each simulator.posts as message (message.id)}
            <div class="flex animate-pin gap-2.5 px-3 py-2">
              <Mascot logo={starboard.logo} colour={AMBER} width={34} class="flex-none" />
              <div class="min-w-0 flex-1">
                <div class="flex items-baseline gap-[7px]">
                  <b class="text-sm text-paper">{starboard.name}</b>
                  <span class="rounded-sm bg-starboard px-[5px] font-mono text-[10px] leading-4 font-semibold text-ink">
                    APP
                  </span>
                </div>
                <div class="mt-[3px] flex items-center gap-1.5 text-sm text-paper">
                  {@render emojiIcon(simulator.counting.star ? "star" : "gg", 17)}
                  <b class="inline-block min-w-[2ch] tabular-nums">
                    {postCount(simulator.board, message, simulator.counting)}
                  </b>
                  <span aria-hidden="true" class="text-stone">|</span>
                  <span
                    class="rounded-sm bg-[#85b7eb2e] px-1.5 font-sans text-[13px] font-semibold whitespace-nowrap text-[#b9d3f1]"
                  >
                    # general › message
                  </span>
                </div>
                <div
                  class="mt-1.5 grid grid-cols-[minmax(0,1fr)_40px] gap-x-3 gap-y-1 rounded-lg border-l-4 border-starboard bg-ink px-3 py-2.5"
                >
                  <div class="min-w-0">
                    <b class="text-sm text-paper">{message.who}</b>
                    {#if message.reply}
                      <div
                        class="mt-[3px] overflow-hidden border-l-[3px] border-stone pl-2 text-xs leading-[1.4] text-ellipsis whitespace-nowrap text-fog"
                      >
                        Replying to <b class="text-sand">{message.reply.who}</b>: {message.reply.text}
                      </div>
                    {/if}
                    <p class="mt-1 text-sm leading-[1.42] text-sand">{@render text(message)}</p>
                  </div>
                  {@render avatar(message.who, "large")}
                  {#if message.gif}{@render gif(true)}{/if}
                </div>
              </div>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
  <div
    class="flex flex-wrap items-center gap-x-[22px] gap-y-2.5 border-t-[1.5px] border-line bg-soot px-3.5 py-2.5 font-sans text-[13px] font-semibold text-paper"
  >
    <span class="flex items-center gap-2">
      On the board at
      {@render stepper(
        simulator.counting.required,
        ["Fewer reactions needed", "More reactions needed"],
        () => simulator.change(lowerRequired),
        () => simulator.change(raiseRequired),
      )}
    </span>
    <span class="flex items-center gap-2">
      off again at
      {@render stepper(
        removalCount(simulator.counting),
        ["Remove posts at a lower count", "Remove posts at a higher count"],
        () => simulator.change(lowerRemoval),
        () => simulator.change(raiseRemoval),
      )}
    </span>
    <span class="flex items-center gap-1.5">
      counts
      {#each EMOJIS as emoji (emoji)}
        {@const on = simulator.counting[emoji]}
        <button
          type="button"
          aria-pressed={on}
          aria-label={EMOJI_LABELS[emoji]}
          class="flex cursor-pointer items-center rounded-lg border-[1.5px] px-2 py-[3px]"
          style:border-color={on ? AMBER : "#5f5e5a"}
          style:background={on ? "#4a3a1e" : "#1b1b1a"}
          onclick={() => simulator.change((counting) => toggleEmoji(counting, emoji))}
        >
          {@render emojiIcon(emoji, 16)}
        </button>
      {/each}
    </span>
    <span class="flex-1"></span>
    <span class="font-mono text-[11.5px] font-normal text-fog">
      the board follows on a message's next reaction · bots and your own stars don't count
    </span>
  </div>
</div>
