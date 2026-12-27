<script setup lang="ts">
import { useRoute } from "vue-router";
import { t } from "@/i18n";

const route = useRoute();
const origin = window.location.origin;
</script>

<template>
  <div>
    <section class="hf-section hf-band">
      <h1 class="hf-h1">{{ t("contactPage.title") }}</h1>
      <p class="hf-sub">{{ t("contactPage.subtitle") }}</p>
      <p v-if="route.query.success" class="sent" role="status">{{ t("contactPage.successMessage") }}</p>
    </section>

    <div class="hf-section columns">
      <section>
        <h2>{{ t("contactPage.sendMessage") }}</h2>

        <form action="https://formsubmit.co/6356a8a605f3c7bf8fcf5cd007f06cd7" method="POST">
          <input type="hidden" name="_captcha" value="false" />
          <input type="hidden" name="_next" :value="`${origin}/contact?success=true`" />

          <label>
            {{ t("contactPage.form.name") }}
            <input type="text" name="name" autocomplete="name" required />
          </label>

          <label>
            {{ t("contactPage.form.email") }}
            <input type="email" name="email" autocomplete="email" required />
          </label>

          <label>
            {{ t("contactPage.form.message") }}
            <textarea rows="6" name="message" required></textarea>
          </label>

          <button type="submit" class="hf-button">{{ t("contactPage.form.submit") }}</button>
        </form>
      </section>

      <section class="info">
        <h2>{{ t("contactPage.reachUs") }}</h2>
        <p class="social">
          <a href="https://www.instagram.com/halalformosa" target="_blank" rel="noopener" class="hf-link">{{ t("common.instagram") }}</a>
          <a href="https://www.tiktok.com/@halalformosa" target="_blank" rel="noopener" class="hf-link">{{ t("common.tiktok") }}</a>
        </p>

        <h2>{{ t("contactPage.officeInfo") }}</h2>
        <p>{{ t("contactPage.officeIntro") }}</p>
        <dl>
          <dt>{{ t("contactPage.officeAddressLabel") }}</dt>
          <dd>
            {{ t("contactPage.officeAddressLine1") }}<br />
            <a href="https://maps.app.goo.gl/Nh7HTgh2soifnXtv7" target="_blank" rel="noopener noreferrer">
              {{ t("contactPage.officeAddressLine2") }}<br />
              {{ t("contactPage.officeAddressLine3") }}
            </a>
          </dd>
          <dt>{{ t("contactPage.officePhoneLabel") }}</dt>
          <dd><a href="tel:+886287515503">+886 2 8751 5503</a></dd>
        </dl>
        <p class="note">{{ t("contactPage.visitNote") }}</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.sent {
  max-width: 62ch;
  margin-top: 24px;
  padding: 16px 20px;
  border: 2px solid var(--line);
  border-radius: 14px;
  background: var(--card);
  font-size: 18px;
  font-weight: 700;
}

.columns {
  display: grid;
  grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
  gap: clamp(44px, 7vw, 110px);
}

h2 {
  font-size: 27px;
  font-weight: 900;
}

form {
  display: grid;
  gap: 20px;
  margin-top: 22px;
}

label {
  font-weight: 700;
}

input:not([type="hidden"]),
textarea {
  display: block;
  width: 100%;
  min-height: 52px;
  margin-top: 6px;
  padding: 12px 14px;
  border: 2px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  font-size: 17px;
  font-weight: 400;
}

.dark :is(input, textarea) {
  border-color: var(--color-slate-500);
}

textarea {
  resize: vertical;
}

form .hf-button {
  justify-self: start;
  min-height: 52px;
  padding-inline: 30px;
  font-size: 17px;
}

.info {
  font-size: 17px;
  line-height: 1.6;
}

.social {
  display: flex;
  flex-wrap: wrap;
  gap: 0 26px;
  margin: 10px 0 34px;
}

.info h2 + p:not(.social) {
  margin-top: 14px;
}

dt {
  margin-top: 18px;
  font-weight: 800;
}

dd a {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.note {
  margin-top: 18px;
}

@media (max-width: 860px) {
  .columns {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
