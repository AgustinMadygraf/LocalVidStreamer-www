import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "@/App.vue";
import router from "@/router";
import { appContainer } from "@/application/container";
import { setAppContainer } from "@/application/runtimeContainer";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import "@/styles/main.css";

const app = createApp(App);

setAppContainer(appContainer);
document.documentElement.setAttribute("data-bs-theme", "light");

app.use(createPinia());
app.use(router);
app.mount("#app");
