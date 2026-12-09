<script lang="ts">
  import { Mascot, type Locale } from "@librebots/ui";
  import { HOME_COPY } from "./copy";
  import { DAY_END, DAY_START, advanceDay, clampDay, clockAt, nextNotice, notificationsAt } from "./day";

  let { locale }: { locale: Locale } = $props();

  const KEY_STEPS: Record<string, number> = {
    ArrowLeft: -10,
    ArrowDown: -10,
    ArrowRight: 10,
    ArrowUp: 10,
    PageDown: -60,
    PageUp: 60,
  };

  let minutes = $state(13 * 60 + 30);
  let playing = $state(false);

  const clock = $derived(clockAt(minutes));
  const copy = $derived(HOME_COPY[locale].day);
  const notifications = $derived(notificationsAt(minutes, locale));
  const progress = $derived((((minutes - DAY_START) / (DAY_END - DAY_START)) * 100).toFixed(2));

  $effect(() => {
    if (!playing) return;
    const timer = setInterval(() => (minutes = advanceDay(minutes)), 60);
    return () => clearInterval(timer);
  });

  function togglePlay() {
    if (!playing && matchMedia("(prefers-reduced-motion: reduce)").matches) {
      minutes = DAY_END;
      return;
    }
    playing = !playing;
  }

  function scrubTo(value: number) {
    const time = clampDay(value);
    if (!playing && time === minutes) return;
    playing = false;
    minutes = time;
  }

  function timeUnder(event: PointerEvent): number {
    if (!(event.currentTarget instanceof Element)) return minutes;
    const track = event.currentTarget.getBoundingClientRect();
    return DAY_START + ((event.clientX - track.left) / track.width) * (DAY_END - DAY_START);
  }

  function startScrub(event: PointerEvent) {
    if (event.button) return;
    event.preventDefault();
    if (event.currentTarget instanceof Element) event.currentTarget.setPointerCapture(event.pointerId);
    scrubTo(timeUnder(event));
  }

  function scrub(event: PointerEvent) {
    if (event.currentTarget instanceof Element && event.currentTarget.hasPointerCapture(event.pointerId)) {
      scrubTo(timeUnder(event));
    }
  }

  function scrubByKey(event: KeyboardEvent) {
    const step = KEY_STEPS[event.key];
    if (step === undefined && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    scrubTo(event.key === "Home" ? DAY_START : event.key === "End" ? DAY_END : minutes + (step ?? 0));
  }
</script>

<div class="overflow-hidden rounded-panel border-2 border-ink bg-shell shadow-panel">
  <div
    class="flex items-center gap-3 bg-ink px-3 py-2.5 text-paper"
    style:background-image="repeating-linear-gradient(180deg,#f1efe824 0 2px,transparent 2px 5px)"
  >
    <span
      class="w-[calc(5.8ch+16px)] flex-none overflow-hidden rounded-control bg-ink px-2 text-center font-display text-[26px] leading-[1.2] font-extrabold tracking-[-.02em] whitespace-nowrap tabular-nums"
    >
      {clock}
    </span>
    <div
      role="slider"
      tabindex="0"
      aria-label={copy.slider}
      aria-valuemin={DAY_START}
      aria-valuemax={DAY_END}
      aria-valuenow={minutes}
      aria-valuetext={clock}
      class="relative h-6 w-0 min-w-0 flex-[1_1_0] cursor-pointer touch-none"
      onpointerdown={startScrub}
      onpointermove={scrub}
      onkeydown={scrubByKey}
    >
      <span aria-hidden="true" class="absolute top-2.5 right-0 left-0 h-1 rounded-[2px] bg-stone"></span>
      <span aria-hidden="true" class="absolute top-2.5 left-0 h-1 rounded-[2px] bg-paper" style:width="{progress}%"
      ></span>
      <span
        aria-hidden="true"
        class="absolute top-[3px] box-content h-3.5 w-3.5 rounded-full border-2 border-ink bg-paper shadow-[0_0_0_2px_#f1efe8]"
        style:left="calc({progress}% - 9px)"
      ></span>
    </div>
    <button
      type="button"
      class="w-[76px] flex-none cursor-pointer rounded-lg border-2 border-paper bg-paper py-[5px] text-center font-sans text-[13px] font-semibold whitespace-nowrap text-ink"
      onclick={togglePlay}
    >
      {playing ? copy.pause : copy.play}
    </button>
  </div>
  <ol aria-live="polite" class="flex h-[360px] flex-col gap-2.5 overflow-hidden p-3.5">
    {#if !notifications.length}
      <li class="rounded-xl border-2 border-dashed border-fog p-3.5 font-mono text-[13px] text-stone">
        {copy.quiet}
      </li>
    {/if}
    {#each notifications as notification, i (notification.time)}
      <li class="transition-opacity duration-500" style:opacity={notification.opacity}>
        <div
          class="flex animate-pin gap-3 rounded-xl border-2 border-ink bg-paper px-3 py-2.5"
          style:box-shadow="5px 5px 0 {notification.bot.colour}"
        >
          <Mascot
            logo={notification.bot.logo}
            colour={notification.bot.colour}
            width={36}
            blink
            blinkDelay={(i * 0.7).toFixed(1)}
            class="flex-none"
          />
          <div class="min-w-0 flex-1">
            <div class="flex justify-between gap-2.5 font-mono text-[11.5px] font-semibold">
              <span>{notification.bot.name}</span><span class="font-normal text-stone">{notification.clock}</span>
            </div>
            <p class="mt-[3px] text-[14.5px] leading-[1.35]">{notification.text}</p>
          </div>
        </div>
      </li>
    {/each}
  </ol>
  <div class="border-t-2 border-rule px-3.5 py-1.5 font-mono text-[11.5px] text-ash">{nextNotice(minutes, locale)}</div>
</div>
