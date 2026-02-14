import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "@/App.vue";
import router from "@/router";
import { appContainer } from "@/application/container";
import { setAppContainer } from "@/application/runtimeContainer";
import "@/styles/main.css";

const app = createApp(App);

setAppContainer(appContainer);

app.use(createPinia());
app.use(router);
app.mount("#app");
