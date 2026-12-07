<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLButtonAttributes } from "svelte/elements";

  let { children, type = "button", ...rest }: HTMLButtonAttributes & { children: Snippet } = $props();
</script>

<button {type} class="rounded bg-org px-4 py-2 text-background" {...rest}>
  {@render children()}
</button>
