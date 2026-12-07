import { BOTS, type BotSlug } from "@librebots/ui/bots";
import { BOT_CONTENT, SCENES, TERMINAL, WALLPAPERS, channelBot, type Channel } from "./content";
import {
  boardChange,
  boardChangeText,
  MESSAGES,
  noReactions,
  toggleReaction,
  type Board,
  type MessageId,
  type ReactionKind,
} from "./starboard-demo";

export type SystemWindow = "about" | "chat" | "folder" | "term" | "privacy";
export type WindowId = SystemWindow | BotSlug;

export interface WindowState {
  open: boolean;
  minimised: boolean;
  closing: boolean;
  x: number;
  y: number;
  z: number;
  delay: number;
  origin: string;
}

export interface Toast {
  bot: BotSlug | null;
  heading?: string;
  text: string;
  action?: { label: string; target: "board" | BotSlug };
}

export const WINDOW_ORDER: readonly WindowId[] = [
  "about",
  "chat",
  "folder",
  "term",
  "privacy",
  ...BOTS.map((bot) => bot.slug),
];

const BOOT_SECONDS = 2.25;
const PHONE_WIDTH = 760;

const SPOTS: Partial<Record<WindowId, { x: number; y: number }>> = {
  folder: { x: 30, y: 330 },
  term: { x: 38, y: 110 },
  privacy: { x: 62, y: 420 },
};

function startingWindows(booting: boolean): Partial<Record<WindowId, WindowState>> {
  const wait = booting ? BOOT_SECONDS : 0;
  const shown = { open: true, minimised: false, closing: false, origin: "50% 100%" };
  return {
    about: { ...shown, x: 3, y: 58, z: 5, delay: wait + 0.05 },
    chat: { ...shown, x: 44, y: 60, z: 6, delay: wait + 0.25 },
  };
}

function closedWindow(id: WindowId): WindowState {
  const index = BOTS.findIndex((bot) => bot.slug === id);
  const { x, y } = SPOTS[id] ?? { x: 5 + index * 3, y: 110 + index * 24 };
  return { open: false, minimised: false, closing: false, x, y, z: 1, delay: 0, origin: "50% 100%" };
}

/** The state of the home page's desktop, shared by the islands that open its windows. */
export class Desktop {
  windows = $state(startingWindows(true));
  z = $state(6);
  booting = $state(true);
  bootRun = $state(0);
  still = $state(false);
  terminalLines = $state(0);
  channel = $state<Channel>("general");
  sceneStep = $state(1);
  statusTick = $state(0);
  wallpaper = $state(0);
  menu = $state<{ x: number; y: number } | null>(null);
  toast = $state<Toast | null>(null);
  board = $state<Board>({ reactions: noReactions(), autoStar: false });
  ownReactionNote = $state(false);
  privacyStep = $state<0 | 1 | 2>(0);
  desk: HTMLElement | undefined;

  #bootTimers: ReturnType<typeof setTimeout>[] = [];
  #toastTimer: ReturnType<typeof setTimeout> | undefined;
  #hideTimers: ReturnType<typeof setTimeout>[] = [];

  /** Starts the clocks of the desktop; returns a function that stops all of them. */
  start(): () => void {
    this.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (this.still) this.terminalLines = TERMINAL.length;
    const intervals = [
      setInterval(() => this.#printTerminalLine(), 380),
      setInterval(() => (this.statusTick += 1), 3600),
      setInterval(() => this.#playScene(), 1500),
    ];
    this.#startBoot();
    return () => {
      intervals.forEach(clearInterval);
      this.#bootTimers.forEach(clearTimeout);
      clearTimeout(this.#toastTimer);
      this.#hideTimers.forEach(clearTimeout);
      this.#hideTimers = [];
    };
  }

  skipBoot() {
    if (!this.booting) return;
    this.booting = false;
    for (const id of WINDOW_ORDER) {
      const win = this.windows[id];
      if (win) win.delay = Math.max(0, win.delay - BOOT_SECONDS);
    }
    this.bootRun += 1;
  }

  restart() {
    this.booting = !this.still;
    this.windows = startingWindows(this.booting);
    this.bootRun += 1;
    this.z = 6;
    this.terminalLines = this.still ? TERMINAL.length : 0;
    this.toast = null;
    this.menu = null;
    this.board = { reactions: noReactions(), autoStar: false };
    this.ownReactionNote = false;
    this.channel = "general";
    this.sceneStep = 1;
    this.#startBoot();
  }

  open(id: WindowId, event?: Event) {
    const current = this.windows[id] ?? closedWindow(id);
    this.z += 1;
    this.windows[id] = {
      ...current,
      open: true,
      minimised: false,
      closing: false,
      z: this.z,
      delay: 0,
      origin: this.#originOf(current, event),
    };
    this.menu = null;
  }

  openTerminal(event?: Event) {
    this.open("term", event);
    this.terminalLines = this.still ? TERMINAL.length : 0;
  }

  openBot(slug: BotSlug, event?: Event) {
    const current = this.windows[slug] ?? closedWindow(slug);
    const chat = this.windows.chat ?? closedWindow("chat");
    this.z += 2;
    this.channel = BOT_CONTENT[slug].channel;
    this.sceneStep = 1;
    this.menu = null;
    this.windows.chat = { ...chat, open: true, minimised: false, closing: false, z: this.z - 1, delay: 0 };
    this.windows[slug] = {
      ...current,
      open: true,
      minimised: false,
      closing: false,
      z: this.z,
      delay: 0,
      origin: this.#originOf(current, event),
    };
  }

  openEveryBot() {
    BOTS.forEach((bot, i) => {
      this.z += 1;
      const current = this.windows[bot.slug] ?? closedWindow(bot.slug);
      this.windows[bot.slug] = {
        ...current,
        open: true,
        minimised: false,
        closing: false,
        z: this.z,
        delay: i * 0.07,
        origin: "50% 140%",
      };
    });
    this.menu = null;
  }

  showChannel(channel: Channel) {
    const chat = startingWindows(false).chat ?? closedWindow("chat");
    this.z += 1;
    this.channel = channel;
    this.sceneStep = 1;
    this.menu = null;
    this.windows.chat = {
      ...(this.windows.chat ?? chat),
      open: true,
      minimised: false,
      closing: false,
      z: this.z,
      delay: 0,
      origin: "50% 50%",
    };
  }

  pickChannel(channel: Channel) {
    this.channel = channel;
    this.sceneStep = 1;
  }

  hide(id: WindowId, how: "minimise" | "close") {
    const win = this.windows[id];
    if (!win) return;
    const done = () => {
      win.closing = false;
      if (how === "close") win.open = false;
      else win.minimised = true;
    };
    if (this.still) return done();
    win.closing = true;
    const timer = setTimeout(() => {
      this.#hideTimers = this.#hideTimers.filter((pending) => pending !== timer);
      done();
    }, 200);
    this.#hideTimers.push(timer);
  }

  focus(id: WindowId) {
    const win = this.windows[id];
    if (!win || win.z === this.z) return;
    this.z += 1;
    win.z = this.z;
  }

  moveTo(id: WindowId, x: number, y: number) {
    const win = this.windows[id];
    if (!win) return;
    win.x = x;
    win.y = y;
  }

  tidy() {
    this.windows = startingWindows(false);
    this.z = 6;
    this.menu = null;
  }

  nextWallpaper() {
    this.wallpaper = (this.wallpaper + 1) % WALLPAPERS.length;
  }

  react(id: MessageId, kind: ReactionKind) {
    const reactions = toggleReaction(this.board.reactions, id, kind);
    if (MESSAGES.find((message) => message.id === id)?.own) {
      this.board = { ...this.board, reactions };
      this.ownReactionNote = true;
      return;
    }
    this.#updateBoard({ ...this.board, reactions });
  }

  showToast(toast: Toast) {
    clearTimeout(this.#toastTimer);
    this.toast = toast;
    this.#toastTimer = setTimeout(() => (this.toast = null), 7000);
  }

  followToast(event: Event) {
    const target = this.toast?.action?.target;
    if (target === "board") this.showChannel("starboard");
    else if (target) this.openBot(target, event);
    this.toast = null;
  }

  wipePrivacy() {
    this.privacyStep = 2;
    this.showToast({ bot: null, heading: "Privacy", text: "Deleted. Nothing about you is left." });
  }

  #startBoot() {
    this.#bootTimers.forEach(clearTimeout);
    this.#bootTimers = [
      setTimeout(() => (this.booting = false), this.still ? 0 : BOOT_SECONDS * 1000),
      setTimeout(() => {
        if (!this.board.autoStar) this.#updateBoard({ ...this.board, autoStar: true });
      }, 7000),
      setTimeout(() => {
        if (this.toast) return;
        this.showToast({
          bot: "welcome",
          text: "Hi, new person. Once I ship, everyone who joins your server gets a proper hello, their roles and a quick human check.",
          action: { label: "Show me", target: "welcome" },
        });
      }, 26_000),
    ];
  }

  #updateBoard(next: Board) {
    const change = boardChange(this.board, next);
    this.board = next;
    if (!change) return;
    const label = change.kind === "added" ? "See it" : "Look";
    this.showToast({ bot: "starboard", text: boardChangeText(change), action: { label, target: "board" } });
  }

  #printTerminalLine() {
    if (this.booting || this.terminalLines >= TERMINAL.length) return;
    this.terminalLines += 1;
    const term = this.windows.term;
    if (this.terminalLines === TERMINAL.length && term?.open && !term.minimised) {
      this.showToast({
        bot: "starboard",
        text: "Up on your machine: the hub, its database and me. Watching the stars align.",
      });
    }
  }

  #playScene() {
    const bot = channelBot(this.channel);
    if (this.booting || this.still || bot === "starboard") return;
    this.sceneStep = this.sceneStep >= SCENES[bot].length + 3 ? 1 : this.sceneStep + 1;
  }

  #originOf(win: WindowState, event?: Event): string {
    const from = event?.currentTarget;
    if (!this.desk || !(from instanceof Element) || !this.desk.contains(from) || innerWidth <= PHONE_WIDTH) {
      return "50% 100%";
    }
    const desk = this.desk.getBoundingClientRect();
    const button = from.getBoundingClientRect();
    const x = Math.round(button.left + button.width / 2 - desk.left - (win.x * desk.width) / 100);
    const y = Math.round(button.top + button.height / 2 - desk.top - win.y);
    return `${x}px ${y}px`;
  }
}

export const desktop = new Desktop();
