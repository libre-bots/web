<script lang="ts">
  import type { Locale } from "@librebots/ui";
  import type { Paths } from "../../config";
  import { HOME_COPY } from "./copy";
  import { desktop } from "./desktop-state.svelte";

  let { paths, locale }: { paths: Paths; locale: Locale } = $props();

  const copy = $derived(HOME_COPY[locale].privacy);
</script>

<div class="px-[18px] py-4">
  <h2 class="font-display text-xl leading-[1.15] font-extrabold">{copy.heading}</h2>
  <p class="mt-2.5 text-[14.5px] leading-[1.45]">
    {copy.text}
  </p>
  <div class="mt-3 rounded-menu border-2 border-dashed border-pebble p-2.5 font-mono text-[13px] leading-normal">
    <button
      type="button"
      class="cursor-pointer rounded-[7px] border-2 border-ink bg-ink px-2.5 py-1 font-semibold text-paper"
      onclick={() => (desktop.privacyStep = 1)}
    >
      {copy.try}
    </button>
    {#if desktop.privacyStep === 1}
      <p class="mt-2">{copy.kept}</p>
      <button
        type="button"
        class="mt-1.5 cursor-pointer rounded-[7px] border-2 border-ink px-2.5 py-[3px] text-ink"
        onclick={() => desktop.wipePrivacy()}
      >
        {copy.delete}
      </button>
    {/if}
    <div role="status">
      {#if desktop.privacyStep === 2}
        <p class="mt-2">{copy.deleted}</p>
      {/if}
    </div>
  </div>
  <p class="mt-3"><a class="font-semibold text-ink underline" href={paths.privacy}>{copy.page}</a></p>
</div>
