<script lang="ts">
  import { total, type Tally } from "./board";

  interface Props {
    tally: Tally;
    colour: string;
    small?: boolean;
    class?: string;
  }

  let { tally, colour, small = false, class: className }: Props = $props();

  const stripe = $derived(small ? 2 : 3);

  function share(count: number) {
    return `${((count / (total(tally) || 1)) * 100).toFixed(2)}%`;
  }
</script>

<span
  aria-hidden="true"
  class={[
    "flex overflow-hidden rounded-full border-ink bg-paper",
    small ? "h-2 border-[1.5px]" : "border-2",
    className,
  ]}
>
  <span style:width={share(tally.done)} style:background={colour}></span>
  <span
    class={{ stripes: !small }}
    style:width={share(tally.building)}
    style:background-color="{colour}40"
    style:background-image="repeating-linear-gradient(-45deg,{colour} 0 {stripe}px,transparent {stripe}px {stripe *
      2}px)"
  ></span>
  <span
    class="flex-1"
    style:background-color="{colour}40"
    style:background-image={small ? undefined : "radial-gradient(#2c2c2a66 1px,transparent 1.5px)"}
    style:background-size={small ? undefined : "6px 6px"}
  ></span>
</span>
