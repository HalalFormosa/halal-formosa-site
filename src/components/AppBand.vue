<script setup lang="ts">
import StoreBadges from "@/components/home/StoreBadges.vue";

defineProps<{ title: string; text: string }>();
</script>

<template>
  <section class="hf-section app">
    <div>
      <h2 class="hf-title">{{ title }}</h2>
      <p>{{ text }}</p>
    </div>
    <StoreBadges />
  </section>
</template>

<style scoped>
.app {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px 60px;
  background: var(--ground);
}

p {
  max-width: 48ch;
  margin-top: 14px;
  font-size: 18px;
  line-height: 1.5;
}
</style>
