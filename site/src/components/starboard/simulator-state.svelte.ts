import { react, type Counting, type Emoji } from "../../lib/starboard-counting";
import { CROWD, STARTING_COUNTING, VISITOR, boardStars, messageOf, startingBoard, type MessageId } from "./simulator";

/** The simulator's server, shared by the hero, whose status reports the board, and the simulator itself. */
export class Simulator {
  board = $state(startingBoard());
  counting = $state<Counting>(STARTING_COUNTING);
  crowdStep = $state<number | null>(null);
  posts = $derived(this.board.posted.map(messageOf));
  stars = $derived(boardStars(this.board, this.counting));

  #woke = false;

  react(id: MessageId, emoji: Emoji, actor = VISITOR) {
    const message = messageOf(id);
    this.board = react(this.board, { id, author: message.who }, actor, emoji, this.counting);
  }

  /** Lets the regulars start reacting, once, unless the visitor prefers less motion. */
  wake() {
    if (this.#woke || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    this.#woke = true;
    this.crowdStep = 0;
  }

  playCrowd() {
    if (this.crowdStep === null) return;
    const step = CROWD[this.crowdStep];
    if (!step) {
      this.crowdStep = null;
      return;
    }
    const [actor, id, emoji] = step;
    this.react(id, emoji, actor);
    this.crowdStep += 1;
  }

  change(next: (counting: Counting) => Counting) {
    this.counting = next(this.counting);
  }
}

export const simulator = new Simulator();
