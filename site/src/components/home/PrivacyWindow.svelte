<script lang="ts">
  import type { Paths } from "../../config";
  import { desktop } from "./desktop-state.svelte";

  let { paths }: { paths: Paths } = $props();
</script>

<div class="px-[18px] py-4">
  <h2 class="font-display text-xl leading-[1.15] font-extrabold">/privacy, on every bot.</h2>
  <p class="mt-2.5 text-[14.5px] leading-[1.45]">
    Ask any of them what it keeps about you. It shows you, and deletes it when you say so.
  </p>
  <div class="mt-3 rounded-menu border-2 border-dashed border-pebble p-2.5 font-mono text-[13px] leading-normal">
    <button
      type="button"
      class="cursor-pointer rounded-[7px] border-2 border-ink bg-ink px-2.5 py-1 font-semibold text-paper"
      onclick={() => (desktop.privacyStep = 1)}
    >
      try /privacy
    </button>
    {#if desktop.privacyStep === 1}
      <p class="mt-2">Kept about you: your Discord id. Message text: never.</p>
      <button
        type="button"
        class="mt-1.5 cursor-pointer rounded-[7px] border-2 border-ink px-2.5 py-[3px] text-ink"
        onclick={() => desktop.wipePrivacy()}
      >
        delete it
      </button>
    {/if}
    <div role="status">
      {#if desktop.privacyStep === 2}
        <p class="mt-2">Deleted. Nothing about you is left.</p>
      {/if}
    </div>
  </div>
  <p class="mt-3"><a class="font-semibold text-ink underline" href={paths.privacy}>The privacy page</a></p>
</div>
