<script setup lang="ts">
defineProps<{ src: string; alt: string; width: number; height: number }>();
</script>

<!-- A phone cut off at the bottom, so it can stand on the edge of a section. -->
<template>
  <div class="phone">
    <img :src="src" :alt="alt" :width="width" :height="height" loading="lazy" decoding="async" />
  </div>
</template>

<style scoped>
.phone {
  overflow: hidden;
  border: 9px solid #1b1512;
  border-bottom: 0;
  border-radius: 38px 38px 0 0;
  background: #f7f7f7;
}

.dark .phone {
  border-color: #5e3a40;
}

.phone img {
  display: block;
  width: 100%;
  height: auto;
}
</style>
