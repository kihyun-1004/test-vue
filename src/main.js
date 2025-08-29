import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import mitt from 'mitt'
import VueToast from 'vue-toast-notification'
import VueRouterTab from 'vue-router-tab';
import 'tabulator-tables/dist/css/tabulator_modern.min.css';
import 'vue-toast-notification/dist/theme-default.css'

const emitter = mitt()
const app = createApp(App)
app.config.globalProperties.$emitter = emitter
app.config.globalProperties.$luxon = window.luxon;

app.use(router)
app.use(store)
app.use(VueToast)
app.use(VueRouterTab)

app.mount('#app')
