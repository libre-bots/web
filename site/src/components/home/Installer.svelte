<script lang="ts">
  import { BOTS, Mascot, ORG } from "@librebots/ui";
  import type { Paths } from "../../config";
  import { TERMINAL } from "./content";

  let { paths }: { paths: Paths } = $props();

  type Mode = "hosted" | "self";

  const STEPS = ["Where", "Licence", "What runs", "Install", "Done"];
  const NEXT_LABELS = ["Continue", "Agree", "Install", "Continue", "Start over"];
  const MODES: readonly { mode: Mode; title: string; text: string }[] = [
    { mode: "hosted", title: "Hosted by us", text: "Add them to your server. Free, kept up to date, nothing to run." },
    { mode: "self", title: "On your own server", text: "One compose file: the hub, its database and the bots." },
  ];
  const TICK = "w-4 h-4 grid place-items-center rounded-sm text-[11px] text-paper";

  let step = $state(0);
  let mode = $state<Mode | null>(null);
  let installed = $state(0);

  const hosted = $derived(mode === "hosted");
  const blocked = $derived(step === 0 && !mode);
  const installing = $derived(installed < TERMINAL.length);

  $effect(() => {
    if (step !== 3 || !installing) return;
    const timer = setInterval(() => (installed = Math.min(TERMINAL.length, installed + 1)), 380);
    return () => clearInterval(timer);
  });

  function goTo(target: number) {
    if (target === 3) installed = matchMedia("(prefers-reduced-motion: reduce)").matches ? TERMINAL.length : 0;
    step = target;
  }

  function next() {
    if (step === 0) {
      if (mode) goTo(hosted ? 4 : 1);
    } else if (step === 4) {
      step = 0;
      mode = null;
      installed = 0;
    } else {
      goTo(step + 1);
    }
  }

  function back() {
    goTo(step === 4 && hosted ? 0 : Math.max(0, step - 1));
  }

  function jump(target: number) {
    if (target === 0 || mode === "self" || (hosted && target === 4)) goTo(target);
  }
</script>

<div class="overflow-hidden rounded-panel border-2 border-ink bg-paper shadow-panel">
  <div
    class="flex h-[38px] items-center bg-ink px-3 font-mono text-xs font-semibold text-paper"
    style:background-image="repeating-linear-gradient(180deg,#f1efe824 0 2px,transparent 2px 5px)"
  >
    <span class="flex-1 text-center"><span class="rounded-control bg-ink px-3 py-[3px]">Install Libre Bots</span></span>
  </div>
  <div class="grid grid-cols-[180px_minmax(0,1fr)] phone:grid-cols-[minmax(0,1fr)]">
    <ol class="flex flex-col gap-0.5 border-r-2 border-rule bg-shell px-2 py-3.5">
      {#each STEPS as label, i (label)}
        {@const skipped = hosted && step === 4 && i > 0 && i < 4}
        <li>
          <button
            type="button"
            aria-current={i === step ? "step" : "false"}
            class={[
              "flex w-full cursor-pointer items-center gap-2.5 rounded-[7px] px-2.5 py-[7px] text-left font-sans text-sm font-semibold",
              i === step ? "bg-ink text-paper" : skipped ? "text-stone" : "text-ink",
            ]}
            onclick={() => jump(i)}
          >
            <span
              class="box-content grid h-5 w-5 flex-none place-items-center rounded-full border-2 border-current font-mono text-[10px] font-semibold"
            >
              {skipped ? "–" : i < step ? "✓" : i + 1}
            </span>{label}
          </button>
        </li>
      {/each}
    </ol>
    <div class="flex min-h-[400px] flex-col">
      <div class="flex-1 p-[clamp(16px,2vw,26px)]">
        {#if step === 0}
          <h3 class="font-display text-xl leading-[1.2] font-extrabold">Where should they live?</h3>
          <div class="mt-3.5 grid gap-2.5">
            {#each MODES as option (option.mode)}
              {@const on = mode === option.mode}
              <button
                type="button"
                aria-pressed={on}
                class={[
                  "flex cursor-pointer items-start gap-3 rounded-xl border-2 border-ink px-3.5 py-3 text-left",
                  on ? "bg-ink text-paper shadow-[5px_5px_0_#ceda84]" : "bg-paper text-ink",
                ]}
                onclick={() => (mode = option.mode)}
              >
                <span
                  aria-hidden="true"
                  class="mt-[2px] h-[18px] w-[18px] flex-none rounded-full border-2 border-current p-[3px]"
                >
                  <span class={["block h-full w-full rounded-full", on ? "bg-paper" : ""]}></span>
                </span>
                <span>
                  <b class="text-base">{option.title}</b>
                  <span class="mt-[3px] block text-[14.5px] leading-[1.4]">{option.text}</span>
                </span>
              </button>
            {/each}
          </div>
        {:else if step === 1}
          <h3 class="font-display text-xl leading-[1.2] font-extrabold">The licence, in short</h3>
          <div class="mt-3 rounded-menu border-2 border-ink bg-linen p-3.5 font-mono text-[13px] leading-[1.65]">
            <b>MIT License</b><br />Use it, change it, share it, even sell it. Keep the copyright notice with it. No
            warranty: if it breaks, you keep both pieces.
          </div>
          <p class="mt-3 text-[15px] leading-normal text-ash">
            Hosted or not, the code is the same, and it's all on GitHub.
          </p>
        {:else if step === 2}
          <h3 class="font-display text-xl leading-[1.2] font-extrabold">What compose starts</h3>
          <ul class="mt-3 grid gap-1.5 font-mono text-[13px]">
            <li class="flex items-center gap-2.5">
              <span aria-hidden="true" class={[TICK, "bg-ink"]}>✓</span>hub · Go, talks gRPC to the bots
            </li>
            <li class="flex items-center gap-2.5">
              <span aria-hidden="true" class={[TICK, "bg-ink"]}>✓</span>database · the hub's own
            </li>
            {#each BOTS as bot (bot.slug)}
              {@const ready = bot.state === "in development"}
              <li class={["flex items-center gap-2.5", ready ? "text-ink" : "text-stone"]}>
                <span aria-hidden="true" class={[TICK, "border-2 border-ink", ready ? "bg-ink" : ""]}>
                  {ready ? "✓" : ""}
                </span>
                <Mascot logo={bot.logo} colour={bot.colour} width={20} />
                {bot.name} · {ready ? "in development" : "joins when it ships"}
              </li>
            {/each}
          </ul>
        {:else if step === 3}
          <div class="mb-1.5 flex justify-between font-mono text-xs">
            <span>{installing ? "Installing…" : "Installed."}</span><span class="text-stone">docker compose up</span>
          </div>
          <div class="box-content h-3 overflow-hidden rounded-full border-2 border-ink">
            <div
              class={["h-full bg-ink", installing && "stripes"]}
              style:background-image="repeating-linear-gradient(-45deg,#f1efe855 0 6px,transparent 6px 12px)"
            ></div>
          </div>
          <div
            role="log"
            class="mt-3 min-h-[240px] rounded-menu bg-coal px-3 py-2.5 font-mono text-xs leading-[1.55] text-sand"
          >
            {#each TERMINAL.slice(0, installed) as line, i (i)}
              <div class="flex">
                <span class="w-[11ch] flex-none" style:color={line.colour}>{line.prompt}</span>{line.text}
              </div>
            {/each}
          </div>
        {:else}
          <Mascot logo={ORG.logo} colour="#2c2c2a" eyes="#f1efe8" width={56} height={68} antenna blink />
          {#if hosted}
            <h3 class="mt-3 font-display text-xl leading-[1.2] font-extrabold">That was the whole installer.</h3>
            <p class="mt-3 text-base leading-normal">
              Pick a bot, press Add to Discord, choose your server. Servers, updates and the database are our problem.
            </p>
            <p class="mt-2.5 text-[15px] leading-normal text-ash">
              LibreStarboard comes first. The others follow as they ship.
            </p>
            <p class="mt-3.5 flex flex-wrap gap-x-[18px] gap-y-2 font-semibold">
              <a class="text-ink underline" href={paths.bots.starboard}>LibreStarboard page</a>
              <a class="text-ink underline" href={paths.roadmap}>Roadmap</a>
            </p>
          {:else}
            <h3 class="mt-3 font-display text-xl leading-[1.2] font-extrabold">Running on your machine.</h3>
            <p class="mt-3 text-base leading-normal">
              The hub, its database and LibreStarboard are up. The others join the compose file as they ship.
            </p>
            <p class="mt-2.5 text-[15px] leading-normal text-ash">
              The self-hosting docs walk you through the Discord side: your own bot application and its invite.
            </p>
            <p class="mt-3.5 flex flex-wrap gap-x-[18px] gap-y-2 font-semibold">
              <a class="text-ink underline" href={paths.selfHosting}>Self-hosting guide</a>
              <a class="text-ink underline" href={paths.kit}>Build a bot with the kit</a>
              <a class="text-ink underline" href={paths.github}>GitHub</a>
            </p>
          {/if}
        {/if}
      </div>
      <div
        class="flex justify-end gap-2.5 border-t-2 border-dust px-[clamp(16px,2vw,26px)] py-3 font-sans text-sm font-semibold"
      >
        <button
          type="button"
          class="cursor-pointer rounded-[9px] border-2 border-ink px-4 py-2 text-ink"
          onclick={back}
        >
          Back
        </button>
        <button
          type="button"
          aria-disabled={blocked}
          class="cursor-pointer rounded-[9px] border-2 border-ink bg-ink px-[18px] py-2 text-paper"
          style:opacity={blocked ? 0.45 : 1}
          onclick={next}
        >
          {NEXT_LABELS[step]}
        </button>
      </div>
    </div>
  </div>
</div>
