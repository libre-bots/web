import type { Status } from "../../lib/roadmap/fields";
import type { View } from "./board";

/** What the board shows, shared by the hero, whose rows pick a bot, and the board. */
export class BoardView implements View {
  bot = $state(0);
  query = $state("");
  status = $state<Status | null>(null);
  open = $state<Record<number, boolean> | null>(null);
  shut = $state<Record<number, boolean>>({});
  more = $state(0);

  pick(bot: number) {
    this.bot = bot;
    this.open = null;
    this.shut = {};
    this.more = 0;
  }

  search(query: string) {
    this.query = query;
    this.shut = {};
    this.more = 0;
  }

  filter(status: Status | null) {
    this.status = status;
    this.shut = {};
    this.more = 0;
  }
}

export const boardView = new BoardView();
