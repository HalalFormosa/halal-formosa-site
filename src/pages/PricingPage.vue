<script setup lang="ts">
import { useRoute } from "vue-router";
import Pricing from "@/components/Pricing.vue";

const route = useRoute();
</script>

<template>
  <Pricing :key="String(route.query.for)" :initial-audience="route.query.for === 'business' ? 'business' : 'customer'" />
</template>
