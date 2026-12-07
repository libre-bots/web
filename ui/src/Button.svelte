<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  let { children, type = "button", ...rest }: HTMLButtonAttributes & { children: Snippet } = $props();
</script>

<button {type} class="rounded bg-paper px-4 py-2 text-ink" {...rest}>
  {@render children()}
</button>
