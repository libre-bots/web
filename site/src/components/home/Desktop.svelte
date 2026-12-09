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
    type Logo,
  } from "@librebots/ui";
  import { untrack } from "svelte";
  import { MediaQuery } from "svelte/reactivity";
  import { menuLinks, type Paths } from "../../config";
  import AboutWindow from "./AboutWindow.svelte";
  import AppIcon from "./AppIcon.svelte";
  import BotWindow from "./BotWindow.svelte";
  import { APP_ICONS, BIN_ICON, CHANNEL_NAMES, LINK_ICONS, ORG_ICON, WALLPAPERS, channelBot } from "./content";
  import { HOME_COPY } from "./copy";
  import { WINDOW_ORDER, desktop, type WindowId } from "./desktop-state.svelte";
  import FolderWindow from "./FolderWindow.svelte";
  import PrivacyWindow from "./PrivacyWindow.svelte";
  import ServerWindow from "./ServerWindow.svelte";
  import { statusLines } from "./starboard-demo";
  import TerminalWindow from "./TerminalWindow.svelte";

  interface Props {
    paths: Paths;
    servers: string;
    locale: Locale;
  }

  let { paths, servers, locale }: Props = $props();

  interface Chrome {
    label: string;
    title: string;
    icon: Logo;
    accent: string | null;
    width: string;
    shadow: string;
    status: string;
  }

  const FLAT = "8px 8px 0 #1b1b1a";
  const RAINBOW = BOTS_BY_LOCALE.en.map((bot, i) => `${(i + 1) * 5}px ${(i + 1) * 5}px 0 ${bot.colour}`).join(",");

  let desk = $state<HTMLElement>();
  let drag: {
    id: WindowId;
    startX: number;
    startY: number;
    x: number;
    y: number;
    maxX: number;
    width: number;
    height: number;
  } | null = null;

  const phone = new MediaQuery("max-width: 760px");

  const copy = $derived(HOME_COPY[locale].desktop);
  const bots = $derived(BOTS_BY_LOCALE[locale]);
  const states = $derived(BOT_STATES[locale]);
  const channelOwner = $derived(findBot(channelBot(desktop.channel), locale));
  const chatStatus = $derived.by(() => {
    if (channelOwner.slug !== "starboard") return `${channelOwner.name} · ${states.planned}`;
    const lines = statusLines(desktop.board, locale);
    return `LibreStarboard · ${lines[desktop.statusTick % lines.length]}`;
  });
  const topWindow = $derived(
    WINDOW_ORDER.filter((id) => desktop.windows[id]?.open && !desktop.windows[id]?.minimised).reduce<WindowId | null>(
      (top, id) => (!top || (desktop.windows[id]?.z ?? 0) > (desktop.windows[top]?.z ?? 0) ? id : top),
      null,
    ),
  );
  const minimised = $derived(WINDOW_ORDER.filter((id) => desktop.windows[id]?.open && desktop.windows[id]?.minimised));
  const wallpaper = $derived(WALLPAPERS[desktop.wallpaper] ?? WALLPAPERS[0]);

  const menuBots = $derived(bots.map((bot) => ({ bot, href: paths.bots[bot.slug] })));
  const deskLinks = $derived([
    { name: "store", href: "#store" },
    { name: "roadmap", href: paths.roadmap },
    { name: "docs", href: paths.docs },
    { name: "github", href: paths.github },
  ] as const);
  const deskApps = [
    { name: "folder", open: (event: MouseEvent) => desktop.open("folder", event) },
    { name: "chat", open: () => desktop.showChannel(desktop.channel) },
    { name: "term", open: (event: MouseEvent) => desktop.openTerminal(event) },
    { name: "privacy", open: (event: MouseEvent) => desktop.open("privacy", event) },
    { name: "about", open: (event: MouseEvent) => desktop.open("about", event) },
  ] as const;

  $effect(() => {
    desktop.desk = desk;
  });

  $effect(() => untrack(() => desktop.start()));

  function chromeOf(id: WindowId): Chrome {
    switch (id) {
      case "about":
        return {
          ...copy.about,
          icon: ORG_ICON,
          accent: null,
          width: "min(560px,40%)",
          shadow: RAINBOW,
        };
      case "chat":
        return {
          label: copy.chat.label,
          title: `${HOME_COPY[locale].server.name} · #${CHANNEL_NAMES[locale][desktop.channel]}`,
          icon: APP_ICONS.chat.logo,
          accent: channelOwner.colour,
          width: "min(660px,47%)",
          shadow: `10px 10px 0 ${channelOwner.colour}`,
          status: chatStatus,
        };
      case "folder":
        return {
          label: copy.folder.label,
          title: "~/bots",
          icon: APP_ICONS.folder.logo,
          accent: null,
          width: "min(400px,32%)",
          shadow: FLAT,
          status: copy.folder.status,
        };
      case "term":
        return {
          ...copy.term,
          icon: APP_ICONS.term.logo,
          accent: null,
          width: "min(520px,40%)",
          shadow: FLAT,
          status: "~/libre-bots",
        };
      case "privacy":
        return {
          ...copy.privacy,
          icon: APP_ICONS.privacy.logo,
          accent: null,
          width: "min(340px,28%)",
          shadow: FLAT,
        };
      default: {
        const bot = findBot(id, locale);
        return {
          label: bot.name,
          title: `~/bots/${bot.slug}`,
          icon: bot.logo,
          accent: bot.colour,
          width: "min(380px,30%)",
          shadow: `10px 10px 0 ${bot.colour}`,
          status: `${bot.name} · ${states[bot.state]}`,
        };
      }
    }
  }

  function grab(id: WindowId, event: PointerEvent) {
    const win = desktop.windows[id];
    if (event.button || !desk || !win || innerWidth <= 760) return;
    if (!(event.target instanceof Element) || event.target.closest("button,a")) return;
    const box = desk.getBoundingClientRect();
    const windowWidth = event.target.closest("section")?.getBoundingClientRect().width ?? 0;
    event.preventDefault();
    if (event.currentTarget instanceof Element) event.currentTarget.setPointerCapture(event.pointerId);
    drag = {
      id,
      startX: event.clientX,
      startY: event.clientY,
      x: win.x,
      y: win.y,
      maxX: ((box.width - windowWidth) / box.width) * 100,
      width: box.width,
      height: box.height,
    };
  }

  function dragWindow(event: PointerEvent) {
    if (!drag) return;
    const x = Math.max(-20, Math.min(drag.maxX, drag.x + ((event.clientX - drag.startX) / drag.width) * 100));
    const y = Math.max(40, Math.min(drag.height - 60, drag.y + event.clientY - drag.startY));
    desktop.moveTo(drag.id, x, y);
  }

  function openContextMenu(event: MouseEvent) {
    if (!desk || !(event.target instanceof Element)) return;
    if (event.target.closest("section,nav,header,button,a,[role=menu],[role=status]")) return;
    event.preventDefault();
    const box = desk.getBoundingClientRect();
    desktop.menu = {
      x: Math.round(Math.max(4, Math.min(event.clientX - box.left, box.width - 260))),
      y: Math.round(Math.max(40, Math.min(event.clientY - box.top, box.height - 380))),
    };
  }

  function moveMenuFocus(event: KeyboardEvent) {
    if (event.key === "Escape") {
      desktop.menu = null;
      return;
    }
    let step: number;
    if (event.key === "ArrowDown") step = 1;
    else if (event.key === "ArrowUp") step = -1;
    else return;
    if (!(event.currentTarget instanceof HTMLElement)) return;
    event.preventDefault();
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("[role=menuitem]")];
    const at = items.findIndex((item) => item === document.activeElement);
    items[(at + step + items.length) % items.length]?.focus();
  }

  function focusFirstItem(menu: HTMLElement) {
    menu.querySelector<HTMLElement>("[role=menuitem]")?.focus({ focusVisible: false });
  }

  function cycleWallpaper(event: MouseEvent) {
    event.stopPropagation();
    desktop.nextWallpaper();
  }
</script>

<div
  bind:this={desk}
  class="relative h-[clamp(760px,100vh,940px)] overflow-hidden bg-ink text-paper phone:flex phone:h-auto! phone:flex-col phone:pb-7"
  style:background-image={wallpaper.image}
  style:background-size={wallpaper.size}
  role="presentation"
  oncontextmenu={openContextMenu}
  onclick={() => (desktop.menu = null)}
  onpointermove={dragWindow}
  onpointerup={() => (drag = null)}
  onpointercancel={() => (drag = null)}
>
  <MenuBar
    app="Libre Bots"
    homeHref={paths.home}
    homeCurrent
    bots={menuBots}
    links={menuLinks(paths, locale)}
    {servers}
    {locale}
    languages={paths.languages}
    class="phone:mb-4"
  />

  <Mascot
    logo={ORG.logo}
    colour="#3a3a37"
    eyes="#232321"
    antenna
    blink
    track
    class="absolute bottom-[34px] left-[3%] z-0 w-[min(250px,18vw)] phone:hidden"
  />

  <div class="absolute top-[50px] right-3 z-0 grid grid-cols-[88px] gap-0.5 phone:hidden">
    {#each deskApps as { name, open } (name)}
      <button
        type="button"
        class="group flex cursor-pointer flex-col items-center gap-[3px] py-[5px] font-mono text-xs text-paper"
        onclick={open}
      >
        <AppIcon icon={APP_ICONS[name]} size={44} />
        <span
          class="rounded-[5px] px-1.5 py-px group-hover:bg-paper group-hover:text-ink group-focus-visible:bg-paper group-focus-visible:text-ink"
        >
          {copy.icons[name]}
        </span>
      </button>
    {/each}
    {#each deskLinks as { name, href } (name)}
      <a class="group flex flex-col items-center gap-[3px] py-[5px] font-mono text-xs text-paper no-underline" {href}>
        <AppIcon icon={LINK_ICONS[name]} size={44} />
        <span
          class="rounded-[5px] px-1.5 py-px group-hover:bg-paper group-hover:text-ink group-focus-visible:bg-paper group-focus-visible:text-ink"
        >
          {copy.icons[name]}
        </span>
      </a>
    {/each}
  </div>

  {#key desktop.bootRun}
    {#each WINDOW_ORDER as id (id)}
      {@const win = desktop.windows[id]}
      {#if win?.open && !win.minimised}
        {@const chrome = chromeOf(id)}
        <Window
          label={chrome.label}
          title={chrome.title}
          icon={chrome.icon}
          accent={chrome.accent}
          active={id === topWindow}
          dark={id === "chat" || id === "term"}
          status={chrome.status}
          shadow={chrome.shadow}
          closing={win.closing}
          {locale}
          class="absolute phone:relative! phone:top-auto! phone:left-auto! phone:mt-0 phone:mr-[22px] phone:mb-7 phone:ml-3 phone:w-auto!"
          style="left:{win.x}%;top:{win.y}px;z-index:{win.z};width:{chrome.width};transform-origin:{win.origin};animation-delay:{win.delay}s"
          onpointerdown={() => desktop.focus(id)}
          ongrab={(event) => grab(id, event)}
          onminimise={() => desktop.hide(id, "minimise")}
          onclose={() => desktop.hide(id, "close")}
        >
          {#if id === "about"}
            <AboutWindow {paths} {locale} />
          {:else if id === "chat"}
            <ServerWindow {locale} />
          {:else if id === "folder"}
            <FolderWindow {locale} />
          {:else if id === "term"}
            <TerminalWindow {locale} />
          {:else if id === "privacy"}
            <PrivacyWindow {paths} {locale} />
          {:else}
            <BotWindow slug={id} {paths} {locale} />
          {/if}
        </Window>
      {/if}
    {/each}
  {/key}

  <a href="#day" class="absolute right-4 bottom-[22px] z-[1] font-mono text-xs text-sand underline phone:hidden">
    {copy.scroll}
  </a>

  <Dock>
    {#each bots as bot, i (bot.slug)}
      <DockItem
        label={copy.openBot(bot.name)}
        tip="{bot.short} · {states[bot.state]}"
        running={!!desktop.windows[bot.slug]?.open}
        onclick={(event) => desktop.openBot(bot.slug, event)}
      >
        <Mascot logo={bot.logo} colour={bot.colour} width={54} blink blinkDelay={blinkDelay(i)} track class="block" />
      </DockItem>
    {/each}
    <DockDivider />
    <DockItem label={copy.openPrivacy} tip={copy.privacyCommand} onclick={(event) => desktop.open("privacy", event)}>
      <AppIcon icon={BIN_ICON} size={54} eyes="#232321" class="block" />
    </DockItem>
    {#each minimised as id (id)}
      {@const bot = bots.find(({ slug }) => slug === id)}
      {@const title = bot?.short ?? chromeOf(id).title}
      <button
        type="button"
        class="mb-2.5 cursor-pointer self-center rounded-menu border-2 px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap text-paper"
        style:border-color={bot?.colour ?? "#a8a59a"}
        aria-label={copy.restore(title)}
        onclick={(event) => desktop.open(id, event)}
      >
        {title}
      </button>
    {/each}
  </Dock>

  {#if desktop.menu}
    <div
      role="menu"
      tabindex="-1"
      aria-label="LibreOS"
      class="absolute z-[9700] box-content flex w-[250px] flex-col rounded-menu border-2 border-night bg-paper p-[5px] font-mono text-[13px] text-ink shadow-menu"
      style:left="{desktop.menu.x}px"
      style:top="{desktop.menu.y}px"
      onkeydown={moveMenuFocus}
      {@attach focusFirstItem}
    >
      {@render item(copy.menu.about, (event) => desktop.open("about", event))}
      {@render item(copy.menu.folder, (event) => desktop.open("folder", event))}
      {@render item(copy.menu.server, () => desktop.showChannel(desktop.channel))}
      {@render item("docker compose up", (event) => desktop.openTerminal(event))}
      {#if !phone.current}
        {@render item(copy.menu.everyBot, () => desktop.openEveryBot())}
      {/if}
      <span aria-hidden="true" class="mx-2 my-1 h-[2px] bg-dust"></span>
      {@render item(copy.menu.wallpaper(copy.wallpapers[wallpaper.name]), cycleWallpaper)}
      {@render item(copy.menu.tidy, () => desktop.tidy())}
    </div>
  {/if}

  {#if desktop.booting}
    <div
      class="boot absolute inset-0 z-[9900] flex cursor-pointer flex-col items-center justify-center gap-[30px] bg-night"
      aria-hidden="true"
      onclick={() => desktop.skipBoot()}
    >
      <svg class="rise" viewBox={ORG.logo.viewBox} width="112" height="136">
        <path d={ORG.logo.body} fill="#f1efe8" />
        <circle class="animate-antenna" cx="512" cy="235" r="40" fill="#ef9f27" />
        <g class="wake"><path d={ORG.logo.eyes} fill="#1b1b1a" /></g>
      </svg>
      <div class="flex w-[224px] gap-[5px]">
        {#each bots as bot, i (bot.slug)}
          <span class="h-1.5 flex-1 overflow-hidden rounded-[3px] bg-line">
            <span
              class="segment block h-full"
              style:background={bot.colour}
              style:animation-delay="{(0.6 + i * 0.13).toFixed(2)}s"
            ></span>
          </span>
        {/each}
      </div>
      <span class="font-mono text-xs font-semibold tracking-[.3em] text-fog">LIBREOS</span>
    </div>
  {/if}
</div>

{#snippet item(label: string, run: (event: MouseEvent) => void)}
  <button
    type="button"
    role="menuitem"
    class="cursor-pointer rounded-control px-2.5 py-[7px] text-left text-ink hover:bg-ink hover:text-paper focus-visible:bg-ink focus-visible:text-paper"
    onclick={run}
  >
    {label}
  </button>
{/snippet}

<style>
  .boot {
    animation: fade 0.45s ease-in 1.8s forwards;
  }

  .boot :global(.animate-antenna) {
    animation-duration: 1.4s;
  }

  @keyframes fade {
    to {
      opacity: 0;
      visibility: hidden;
    }
  }

  .rise {
    animation: rise 0.8s linear(0, 0.3 8%, 0.82 18%, 1.1 28%, 1.04 40%, 0.98 55%, 1.01 72%, 1) both;
  }

  @keyframes rise {
    from {
      transform: translateY(40px) scale(0.5);
      opacity: 0;
    }
  }

  .wake {
    transform-box: fill-box;
    transform-origin: center;
    animation: wake 0.35s 0.7s both;
  }

  @keyframes wake {
    from {
      transform: scaleY(0.08);
    }
  }

  .segment {
    transform-origin: left;
    animation: segment 0.22s ease-out both;
  }

  @keyframes segment {
    from {
      transform: scaleX(0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .boot {
      display: none;
    }
  }
</style>
