<script lang="ts">
  interface Props {
    labels: string[];
    colour: string;
    class?: string;
  }

  let { labels, colour, class: className }: Props = $props();
</script>

<span class={["flex flex-wrap gap-[5px]", className]}>
  {#each labels as label, i (label)}
    <span
      class={["rounded-[5px] px-[9px] py-[3px] font-mono text-xs font-semibold", i ? "bg-ash text-paper" : "text-ink"]}
      style:background={i ? undefined : colour}
    >
      {label}
    </span>
  {/each}
</span>
