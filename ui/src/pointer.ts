const REACH = 260;
const SIDEWAYS = 70;
const UPDOWN = 56;
const THROTTLE_MS = 40;

/** How far a mascot's eyes move, in logo units, towards a pointer `dx`/`dy` pixels from its centre. */
export function eyeOffset(dx: number, dy: number): [number, number] {
  const distance = Math.hypot(dx, dy) || 1;
  const pull = Math.min(1, distance / REACH);
  return [(dx / distance) * SIDEWAYS * pull, (dy / distance) * UPDOWN * pull];
}

/** Lets the eyes of every mascot rendered with `track` follow the pointer; returns a function that stops it. */
export function followPointer(root: ParentNode = document): () => void {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let last = -Infinity;

  const move = (event: PointerEvent) => {
    if (reducedMotion.matches || event.timeStamp - last < THROTTLE_MS) return;
    last = event.timeStamp;
    const height = window.innerHeight;
    for (const mascot of root.querySelectorAll<SVGElement>("[data-track]")) {
      const box = mascot.getBoundingClientRect();
      if (box.bottom < 0 || box.top > height) continue;
      const [x, y] = eyeOffset(event.clientX - box.left - box.width / 2, event.clientY - box.top - box.height / 2);
      mascot.style.setProperty("--ex", `${x.toFixed(1)}px`);
      mascot.style.setProperty("--ey", `${y.toFixed(1)}px`);
    }
  };

  document.addEventListener("pointermove", move, { passive: true });
  return () => document.removeEventListener("pointermove", move);
}
