import { createApp } from 'vue'
import App from '@/App.vue'
import router from '@/router'
import { createMessageDialog } from '@/components/message'
import { VueQueryPlugin } from '@tanstack/vue-query'
import queryClient from '@/tanstackQuery/index'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import '@/css/rootCSS.css'
import '@/css/tailwindcss.pcss'

const app = createApp(App)

app.use(VueQueryPlugin, { queryClient })

app.use(router)

app.use(ElementPlus)

// // 【关键】先注册全局 Promise 错误监听
// window.addEventListener('unhandledrejection', (event) => {
//   event.preventDefault(); // 阻止浏览器默认报错
//   const errorMsg = typeof event.reason === 'string'? event.reason: '发生未知错误';
//   console.log('全局捕获到 Promise 错误:', errorMsg);
//   createMessageDialog(errorMsg); // 调用弹窗
// });

app.config.errorHandler = (err) => {
    const error = err as string
    console.error(error)
    createMessageDialog(error)
}

app.mount('#app')
