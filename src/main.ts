import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'

// 说明：这里刻意不监听 vite:preloadError 去 preventDefault —— Vite 的处理器在 preventDefault 时会吞掉
// 重试后的错误，vue-router 收不到通知，表现就是「点了没反应」。分包/CSS 加载失败统一由 router.onError 兜底。

// 创建Vue应用实例
const app = createApp(App)

// 使用路由
app.use(router)

// 挂载应用
app.mount('#app')
