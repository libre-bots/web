<script lang="ts">
  import type { Locale } from "@librebots/ui";
  import { HOME_COPY } from "./copy";
  import { desktop } from "./desktop-state.svelte";

  let { locale }: { locale: Locale } = $props();

  function restart() {
    scrollTo(0, 0);
    desktop.restart();
  }
</script>

<button
  type="button"
  class="cursor-pointer rounded-[9px] border-2 border-paper px-3.5 py-2 font-mono text-[13px] font-semibold text-paper"
  onclick={restart}
>
  {HOME_COPY[locale].restart}
</button>
