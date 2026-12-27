import { base } from "./shared/api";
import { monitor } from "./shared/monitoring";
import { installLocale } from "./shared/i18n";
import { createApp } from "vue";
import { router } from "./router";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import App from "./App.vue";
import "./style.css";

const app = createApp(App);
monitor(app, base);
installLocale(app).then(() => app.use(router).mount("#app"));
