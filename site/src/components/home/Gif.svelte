<script lang="ts">
  import { ORG } from "@librebots/ui";
</script>

<div class="relative mt-[5px] h-[70px] w-32 overflow-hidden rounded-lg bg-giveaways">
  <span class="absolute top-1.5 left-1.5 rounded-sm bg-ink px-[5px] font-mono text-[10px] font-semibold text-paper">
    GIF
  </span>
  <span aria-hidden="true" class="absolute bottom-[5px] left-[49px] h-[5px] w-[30px] rounded-[50%] bg-[#2c2c2a44]"
  ></span>
  <svg
    class="absolute bottom-2 left-[47px] animate-hop"
    viewBox={ORG.logo.viewBox}
    width="34"
    height="41"
    aria-hidden="true"
  >
    <path d={ORG.logo.body} fill="#2c2c2a" />
    <path d={ORG.logo.eyes} fill="#ed93b1" />
  </svg>
</div>
