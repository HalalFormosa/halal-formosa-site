<script setup lang="ts">
import LegalPage from "@/components/LegalPage.vue";
import { t } from "@/i18n";
</script>

<template>
  <LegalPage page="termsPage">
    <p class="service">
      {{ t("termsPage.serviceName") }}: <strong>Halal Formosa</strong><br />
      {{ t("termsPage.serviceProvider") }}: <strong>YiQi Global Consulting (藝啟文創行銷有限公司)</strong>
    </p>
  </LegalPage>
</template>

<style scoped>
.service {
  margin-top: 2.4em;
  padding-top: 1.2em;
  border-top: 2px solid var(--line);
}
</style>
