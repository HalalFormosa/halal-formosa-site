<script setup lang="ts">
import HomeDownload from "@/components/home/HomeDownload.vue";
import HomeGuides from "@/components/home/HomeGuides.vue";
import HomePeople from "@/components/home/HomePeople.vue";
import HomePricing from "@/components/home/HomePricing.vue";
import IslandMap from "@/components/home/IslandMap.vue";
import LabelHero from "@/components/home/LabelHero.vue";
import VerdictTotals from "@/components/home/VerdictTotals.vue";
</script>

<template>
  <div>
    <LabelHero />
    <!-- Older links point at /#features. -->
    <span id="features" />
    <VerdictTotals />
    <IslandMap />
    <HomeGuides />
    <HomePeople />
    <HomePricing />
    <HomeDownload />
  </div>
</template>
