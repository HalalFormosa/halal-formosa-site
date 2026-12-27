import { createApp } from "vue";
import "@fontsource-variable/nunito/index.css";
import "@fontsource-variable/nunito-sans/index.css";
import "./style.css";
import App from "./App.vue";
import "@/theme";

import router from "./router";

createApp(App).use(router).mount("#app");
