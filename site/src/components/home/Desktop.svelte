<script lang="ts">
  import { BOTS, Dock, DockDivider, DockItem, Mascot, MenuBar, ORG, Window, findBot, type Logo } from "@librebots/ui";
  import { untrack } from "svelte";
  import type { Paths } from "../../config";
  import AboutWindow from "./AboutWindow.svelte";
  import AppIcon from "./AppIcon.svelte";
  import BotWindow from "./BotWindow.svelte";
  import { APP_ICONS, BIN_ICON, LINK_ICONS, ORG_ICON, WALLPAPERS, blinkDelay, channelBot } from "./content";
  import { WINDOW_ORDER, desktop, type WindowId } from "./desktop-state.svelte";
  import FolderWindow from "./FolderWindow.svelte";
  import PrivacyWindow from "./PrivacyWindow.svelte";
  import ServerWindow from "./ServerWindow.svelte";
  import { statusLines } from "./starboard-demo";
  import TerminalWindow from "./TerminalWindow.svelte";

  interface Props {
    paths: Paths;
    servers: string;
  }

  let { paths, servers }: Props = $props();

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
  const RAINBOW = BOTS.map((bot, i) => `${(i + 1) * 5}px ${(i + 1) * 5}px 0 ${bot.colour}`).join(",");

  let desk = $state<HTMLElement>();
  let drag: {
    id: WindowId;
    startX: number;
    startY: number;
    x: number;
    y: number;
    width: number;
    height: number;
  } | null = null;

  const channelOwner = $derived(findBot(channelBot(desktop.channel)));
  const chatStatus = $derived.by(() => {
    if (channelOwner.slug !== "starboard") return `${channelOwner.name} · planned`;
    const lines = statusLines(desktop.board);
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

  const menuBots = $derived(BOTS.map((bot) => ({ bot, href: paths.bots[bot.slug] })));
  const menuLinks = $derived([
    { label: "Roadmap", href: paths.roadmap },
    { label: "Docs", href: paths.docs },
    { label: "Discord", href: paths.discord },
    { label: "GitHub", href: paths.github },
  ]);
  const deskLinks = $derived([
    { icon: LINK_ICONS.store, href: "#store" },
    { icon: LINK_ICONS.roadmap, href: paths.roadmap },
    { icon: LINK_ICONS.docs, href: paths.docs },
    { icon: LINK_ICONS.github, href: paths.github },
  ]);
  const deskApps = [
    { icon: APP_ICONS.folder, open: (event: MouseEvent) => desktop.open("folder", event) },
    { icon: APP_ICONS.chat, open: () => desktop.showChannel(desktop.channel) },
    { icon: APP_ICONS.term, open: (event: MouseEvent) => desktop.openTerminal(event) },
    { icon: APP_ICONS.privacy, open: (event: MouseEvent) => desktop.open("privacy", event) },
    { icon: APP_ICONS.about, open: (event: MouseEvent) => desktop.open("about", event) },
  ];

  $effect(() => {
    desktop.desk = desk;
  });

  $effect(() => untrack(() => desktop.start()));

  function chromeOf(id: WindowId): Chrome {
    switch (id) {
      case "about":
        return {
          label: "About Libre Bots",
          title: "about.libre",
          icon: ORG_ICON,
          accent: null,
          width: "min(560px,40%)",
          shadow: RAINBOW,
          status: "MIT · free · no premium tier",
        };
      case "chat":
        return {
          label: "Live server",
          title: `your-server · #${desktop.channel}`,
          icon: APP_ICONS.chat.logo,
          accent: channelOwner.colour,
          width: "min(660px,47%)",
          shadow: `10px 10px 0 ${channelOwner.colour}`,
          status: chatStatus,
        };
      case "folder":
        return {
          label: "Bots folder",
          title: "~/bots",
          icon: APP_ICONS.folder.logo,
          accent: null,
          width: "min(400px,32%)",
          shadow: FLAT,
          status: "1 in development · the rest planned",
        };
      case "term":
        return {
          label: "Terminal",
          title: "terminal",
          icon: APP_ICONS.term.logo,
          accent: null,
          width: "min(520px,40%)",
          shadow: FLAT,
          status: "~/libre-bots",
        };
      case "privacy":
        return {
          label: "Privacy",
          title: "privacy",
          icon: APP_ICONS.privacy.logo,
          accent: null,
          width: "min(340px,28%)",
          shadow: FLAT,
          status: "ids, never message text",
        };
      default: {
        const bot = findBot(id);
        return {
          label: bot.name,
          title: `~/bots/${bot.slug}`,
          icon: bot.logo,
          accent: bot.colour,
          width: "min(380px,30%)",
          shadow: `10px 10px 0 ${bot.colour}`,
          status: `${bot.name} · ${bot.state}`,
        };
      }
    }
  }

  function grab(id: WindowId, event: PointerEvent) {
    const win = desktop.windows[id];
    if (event.button || !desk || !win || innerWidth <= 760) return;
    if (!(event.target instanceof Element) || event.target.closest("button,a")) return;
    const box = desk.getBoundingClientRect();
    event.preventDefault();
    if (event.currentTarget instanceof Element) event.currentTarget.setPointerCapture(event.pointerId);
    drag = {
      id,
      startX: event.clientX,
      startY: event.clientY,
      x: win.x,
      y: win.y,
      width: box.width,
      height: box.height,
    };
  }

  function dragWindow(event: PointerEvent) {
    if (!drag) return;
    const x = Math.max(-20, Math.min(90, drag.x + ((event.clientX - drag.startX) / drag.width) * 100));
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
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!step || !(event.currentTarget instanceof HTMLElement)) return;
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
    links={menuLinks}
    {servers}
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
    {#each deskApps as { icon, open } (icon.label)}
      <button
        type="button"
        class="group flex cursor-pointer flex-col items-center gap-[3px] py-[5px] font-mono text-xs text-paper"
        onclick={open}
      >
        <AppIcon {icon} size={44} />
        <span
          class="rounded-[5px] px-1.5 py-px group-hover:bg-paper group-hover:text-ink group-focus-visible:bg-paper group-focus-visible:text-ink"
        >
          {icon.label}
        </span>
      </button>
    {/each}
    {#each deskLinks as { icon, href } (icon.label)}
      <a class="group flex flex-col items-center gap-[3px] py-[5px] font-mono text-xs text-paper no-underline" {href}>
        <AppIcon {icon} size={44} />
        <span
          class="rounded-[5px] px-1.5 py-px group-hover:bg-paper group-hover:text-ink group-focus-visible:bg-paper group-focus-visible:text-ink"
        >
          {icon.label}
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
          class="absolute phone:relative! phone:top-auto! phone:left-auto! phone:mt-0 phone:mr-[22px] phone:mb-7 phone:ml-3 phone:w-auto!"
          style="left:{win.x}%;top:{win.y}px;z-index:{win.z};width:{chrome.width};transform-origin:{win.origin};animation-delay:{win.delay}s"
          onpointerdown={() => desktop.focus(id)}
          ongrab={(event) => grab(id, event)}
          onminimise={() => desktop.hide(id, "minimise")}
          onclose={() => desktop.hide(id, "close")}
        >
          {#if id === "about"}
            <AboutWindow {paths} />
          {:else if id === "chat"}
            <ServerWindow />
          {:else if id === "folder"}
            <FolderWindow />
          {:else if id === "term"}
            <TerminalWindow />
          {:else if id === "privacy"}
            <PrivacyWindow {paths} />
          {:else}
            <BotWindow slug={id} {paths} />
          {/if}
        </Window>
      {/if}
    {/each}
  {/key}

  <a href="#day" class="absolute right-4 bottom-[22px] z-[1] font-mono text-xs text-sand underline phone:hidden">
    scroll: a day, the store, hosting
  </a>

  <Dock>
    {#each BOTS as bot, i (bot.slug)}
      <DockItem
        label="Open {bot.name}"
        tip="{bot.short} · {bot.state}"
        running={!!desktop.windows[bot.slug]?.open}
        onclick={(event) => desktop.openBot(bot.slug, event)}
      >
        <Mascot logo={bot.logo} colour={bot.colour} width={54} blink blinkDelay={blinkDelay(i)} track class="block" />
      </DockItem>
    {/each}
    <DockDivider />
    <DockItem label="Open the privacy window" tip="/privacy" onclick={(event) => desktop.open("privacy", event)}>
      <AppIcon icon={BIN_ICON} size={54} eyes="#232321" class="block" />
    </DockItem>
    {#each minimised as id (id)}
      {@const bot = BOTS.find(({ slug }) => slug === id)}
      {@const title = bot?.short ?? chromeOf(id).title}
      <button
        type="button"
        class="mb-2.5 cursor-pointer self-center rounded-menu border-2 px-2.5 py-1.5 font-mono text-[11px] whitespace-nowrap text-paper"
        style:border-color={bot?.colour ?? "#a8a59a"}
        aria-label="Restore {title}"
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
      {@render item("About Libre Bots", (event) => desktop.open("about", event))}
      {@render item("Open ~/bots", (event) => desktop.open("folder", event))}
      {@render item("Open the server", () => desktop.showChannel(desktop.channel))}
      {@render item("docker compose up", (event) => desktop.openTerminal(event))}
      {@render item("Open every bot", () => desktop.openEveryBot())}
      <span aria-hidden="true" class="mx-2 my-1 h-[2px] bg-dust"></span>
      {@render item(`Wallpaper: ${wallpaper.name}  ›`, cycleWallpaper)}
      {@render item("Tidy up the desktop", () => desktop.tidy())}
    </div>
  {/if}

  <div role="status" class="absolute top-[50px] right-3 z-[9600] w-[min(340px,calc(100%-24px))]">
    {#if desktop.toast}
      {@const toast = desktop.toast}
      {@const bot = toast.bot ? findBot(toast.bot) : null}
      {@const colour = bot?.colour ?? "#a8a59a"}
      <div
        class="toast flex gap-3 rounded-panel border-2 border-night bg-paper p-3 text-ink"
        style:box-shadow="6px 6px 0 {colour}"
      >
        <Mascot logo={bot?.logo ?? ORG.logo} {colour} width={40} blink class="flex-none" />
        <div class="min-w-0 flex-1">
          <div class="flex justify-between font-mono text-[11px] font-semibold">
            <span>{bot?.name ?? toast.heading}</span><span class="font-normal text-stone">now</span>
          </div>
          <p class="mt-1 mb-2 text-sm leading-[1.35]">{toast.text}</p>
          <div class="flex gap-1.5 font-sans text-xs font-semibold">
            {#if toast.action}
              <button
                type="button"
                class="cursor-pointer rounded-full border-2 border-ink bg-ink px-3 py-1 text-paper"
                onclick={(event) => desktop.followToast(event)}
              >
                {toast.action.label}
              </button>
            {/if}
            <button
              type="button"
              class="cursor-pointer rounded-full border-2 border-ink px-3 py-1 text-ink"
              onclick={() => (desktop.toast = null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      </div>
    {/if}
  </div>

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
        {#each BOTS as bot, i (bot.slug)}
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
  .toast {
    animation: toast-in 0.55s linear(0, 0.3 9%, 0.95 22%, 1.06 34%, 0.99 52%, 1) both;
  }

  @keyframes toast-in {
    from {
      transform: translateX(120%);
    }
  }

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
