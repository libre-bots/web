<script lang="ts" module>
  import type { Bot } from "./bots";

  export interface MenuBot {
    bot: Bot;
    href: string;
    current?: boolean;
    note?: string;
  }

  export interface MenuLink {
    label: string;
    href: string;
    current?: boolean;
  }
</script>

<script lang="ts">
  import { ORG } from "./bots";
  import Mascot from "./Mascot.svelte";

  interface Props {
    app: string;
    homeHref: string;
    homeCurrent?: boolean;
    bots: MenuBot[];
    links: MenuLink[];
    servers?: string;
    class?: string;
  }

  let { app, homeHref, homeCurrent = false, bots, links, servers = "[N]", class: className }: Props = $props();

  let open = $state<"bots" | "all" | null>(null);
  let clock = $state("");
  let botsButton = $state<HTMLButtonElement>();
  let menuButton = $state<HTMLButtonElement>();

  const botPage = $derived(bots.some((item) => item.current));

  $effect(() => {
    const showTime = () => (clock = new Date().toTimeString().slice(0, 5));
    showTime();
    const timer = setInterval(showTime, 10_000);
    return () => clearInterval(timer);
  });

  function toggle(menu: "bots" | "all") {
    open = open === menu ? null : menu;
  }

  function closeOnEscape(event: KeyboardEvent) {
    if (event.key !== "Escape" || !open) return;
    (open === "bots" ? botsButton : menuButton)?.focus();
    open = null;
  }

  function closeOnOutsideClick(event: MouseEvent) {
    if (open && !(event.target instanceof Element && event.target.closest("[data-nav]"))) open = null;
  }
</script>

<svelte:window onclick={closeOnOutsideClick} oncontextmenu={() => (open = null)} onkeydown={closeOnEscape} />

{#snippet botList()}
  {#each bots as { bot, href, current, note } (bot.slug)}
    <li>
      <a
        class={[
          "flex items-center gap-2.5 rounded-control px-2 py-[5px] no-underline hover:aria-[current=false]:bg-sand",
          current ? "bg-ink text-paper" : "text-ink",
        ]}
        {href}
        aria-current={current ? "page" : "false"}
      >
        <Mascot logo={bot.logo} colour={bot.colour} width={28} class="flex-none" />
        <span class="flex min-w-0 flex-col">
          <b class="font-sans text-sm font-bold">{bot.name}</b>
          <span class={["text-[11px]", current ? "text-sand" : "text-stone"]}>{note ?? bot.state}</span>
        </span>
      </a>
    </li>
  {/each}
{/snippet}

<header
  class={[
    "relative z-[9650] box-content flex h-9 items-center gap-3 border-b-2 border-night bg-paper px-3 font-mono text-[13px] text-ink",
    className,
  ]}
>
  <a
    href={homeHref}
    aria-label="Libre Bots home"
    aria-current={homeCurrent ? "page" : "false"}
    class="flex flex-none items-center rounded-control p-1"
  >
    <Mascot logo={ORG.logo} colour="#2c2c2a" eyes="#f1efe8" width={20} height={25} blink antenna />
  </a>
  <b class="min-w-0 overflow-hidden font-bold text-ellipsis whitespace-nowrap">{app}</b>
  <nav aria-label="Site" class="flex items-center gap-1 phone:hidden">
    <div class="relative">
      <button
        bind:this={botsButton}
        type="button"
        data-nav="bots"
        aria-expanded={open === "bots"}
        aria-current={botPage ? "true" : "false"}
        class={[
          "flex cursor-pointer items-center gap-1.5 rounded-control px-2 py-[3px] hover:aria-[current=false]:bg-sand",
          botPage ? "bg-ink text-paper" : open === "bots" ? "bg-sand" : "",
        ]}
        onclick={() => toggle("bots")}
      >
        Bots
        <svg viewBox="0 0 10 10" width="9" height="9" aria-hidden="true">
          <path
            d="M1.5 3.5L5 7L8.5 3.5"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
      {#if open === "bots"}
        <ul
          data-nav="bots"
          class="absolute top-8 left-0 box-content w-[270px] rounded-menu border-2 border-night bg-paper p-[5px] text-ink shadow-menu"
        >
          {@render botList()}
        </ul>
      {/if}
    </div>
    {#each links as { label, href, current } (label)}
      <a
        class={[
          "rounded-control px-2 py-[3px] no-underline hover:aria-[current=false]:bg-sand",
          current ? "bg-ink text-paper" : "text-ink",
        ]}
        {href}
        aria-current={current ? "page" : "false"}
      >
        {label}
      </a>
    {/each}
  </nav>
  <span class="flex-1"></span>
  <span
    class="flex items-center gap-[7px] rounded-full border-2 border-ink px-2.5 py-[2px] font-semibold whitespace-nowrap"
  >
    <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden="true">
      <circle class="animate-antenna" cx="5" cy="5" r="5" fill="#5dcaa5" />
    </svg>
    {servers} servers
  </span>
  <span class="inline-block min-w-[5ch] tabular-nums phone:hidden">{clock}</span>
  <button
    bind:this={menuButton}
    type="button"
    data-nav="all"
    aria-expanded={open === "all"}
    class={[
      "hidden flex-none cursor-pointer rounded-control border-2 border-ink px-2 py-[2px] font-mono text-[13px] font-semibold phone:block",
      open === "all" ? "bg-ink text-paper" : "text-ink",
    ]}
    onclick={() => toggle("all")}
  >
    Menu
  </button>
  {#if open === "all"}
    <nav
      aria-label="Site"
      data-nav="all"
      class="absolute top-10 right-2 hidden w-[min(290px,calc(100%-16px))] rounded-menu border-2 border-night bg-paper p-[5px] text-ink shadow-menu phone:block"
    >
      <p class="px-2 pt-1.5 pb-1 font-mono text-[11px] font-semibold text-stone">Bots</p>
      <ul>
        {@render botList()}
      </ul>
      <span aria-hidden="true" class="mx-2 my-1 block h-[2px] bg-dust"></span>
      {#each links as { label, href, current } (label)}
        <a
          class={[
            "block rounded-control p-2 no-underline hover:aria-[current=false]:bg-sand",
            current ? "bg-ink text-paper" : "text-ink",
          ]}
          {href}
          aria-current={current ? "page" : "false"}
        >
          {label}
        </a>
      {/each}
    </nav>
  {/if}
</header>
