<script lang="ts" module>
  import type { MenuBot } from "./BotMenuItems.svelte";

  export interface TopicLink {
    label: string;
    href: string;
    current?: boolean;
  }

  export interface TopicMenu {
    label: string;
    bots: MenuBot[];
    current?: boolean;
  }

  export type TopicTab = TopicLink | TopicMenu;
</script>

<script lang="ts">
  import BotMenuItems from "./BotMenuItems.svelte";

  interface Props {
    label: string;
    tabs: TopicTab[];
    place: "bar" | "menu";
    class?: string;
  }

  let { label, tabs, place, class: className }: Props = $props();

  let open = $state<number | null>(null);
  let root = $state<HTMLElement>();
  let buttons = $state<HTMLButtonElement[]>([]);
  let row = $state<HTMLUListElement>();

  $effect(() => {
    if (place !== "menu" || !row) return;
    const scrolling = row;
    // The row has no size until the mobile menu opens, so the current tab is scrolled into view then.
    const observer = new ResizeObserver(() => {
      const current = scrolling.querySelector<HTMLElement>('[aria-current="true"]');
      if (current) scrolling.scrollLeft = current.offsetLeft + current.offsetWidth - scrolling.clientWidth;
    });
    observer.observe(scrolling);
    return () => observer.disconnect();
  });

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || open === null) return;
    // Keeps Escape from also closing the mobile menu popover the tabs sit in.
    event.preventDefault();
    buttons[open]?.focus();
    open = null;
  }

  function closeOnOutsideClick(event: MouseEvent) {
    if (open !== null && !(event.target instanceof Node && root?.contains(event.target))) open = null;
  }

  const tabClass = (current: boolean | undefined) => [
    "flex h-[38px] items-center gap-2 rounded-control px-2.5 font-sans text-[18px] leading-none font-bold whitespace-nowrap no-underline",
    current
      ? "bg-ink text-paper"
      : [
          "text-ink hover:shadow-[inset_0_0_0_2px_var(--color-ink)] aria-expanded:shadow-[inset_0_0_0_2px_var(--color-ink)]",
          place === "bar"
            ? "bg-sand hover:bg-paper aria-expanded:bg-paper"
            : "bg-transparent hover:bg-sand aria-expanded:bg-sand",
        ],
  ];
</script>

<svelte:window onclick={closeOnOutsideClick} onkeydown={closeOnEscape} />

{#snippet botMenu(bots: TopicMenu["bots"], position: string)}
  <ul
    class={[
      "m-0 list-none rounded-menu border-2 border-night bg-paper p-[5px] font-mono text-[13px] text-ink shadow-menu",
      position,
    ]}
  >
    <BotMenuItems {bots} ariaCurrent="true" />
  </ul>
{/snippet}

<nav bind:this={root} aria-label={label} class={["relative", className]}>
  <ul
    bind:this={row}
    class={[
      "m-0 flex list-none items-center gap-1 p-0",
      place === "menu" && "overflow-x-auto py-1 [scrollbar-width:none]",
    ]}
  >
    {#each tabs as tab, index (tab.label)}
      <li class={["m-0 flex-none", place === "bar" && "relative"]}>
        {#if "bots" in tab}
          <button
            bind:this={buttons[index]}
            type="button"
            class={["cursor-pointer border-0 font-[inherit]", tabClass(tab.current)]}
            aria-expanded={open === index}
            aria-current={tab.current ? "true" : "false"}
            onclick={() => (open = open === index ? null : index)}
          >
            {tab.label}
            <svg
              viewBox="0 0 10 10"
              width="12"
              height="12"
              aria-hidden="true"
              class={["transition-transform", open === index && "rotate-180"]}
            >
              <path
                d="M1.5 3.5L5 7L8.5 3.5"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </button>
          {#if open === index && place === "bar"}
            {@render botMenu(tab.bots, "absolute top-[calc(100%+8px)] left-0 box-content w-[270px]")}
          {/if}
        {:else}
          <a class={tabClass(tab.current)} href={tab.href} aria-current={tab.current ? "true" : "false"}>{tab.label}</a>
        {/if}
      </li>
    {/each}
  </ul>
  {#if open !== null && place === "menu"}
    {@const tab = tabs[open]}
    {#if tab && "bots" in tab}
      {@render botMenu(tab.bots, "absolute top-full right-0 left-0 z-10")}
    {/if}
  {/if}
</nav>
