import { createApp } from "vue";
import { router } from "./router";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import App from "./App.vue";
import "./style.css";
import "./commerce.css";

createApp(App).use(router).mount("#app");
