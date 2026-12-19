import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import fs from 'node:fs'
import path from 'path'

// history 路由部署在 GitHub Pages 项目站点时，直接访问 /zsxg/team 这类深链会 404；
// 复制一份 index.html 为 404.html，让 Pages 用 SPA 入口兜底，路由再按当前路径渲染
function spaFallback() {
  return {
    name: 'spa-404-fallback',
    apply: 'build' as const,
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist')
      fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'))
    },
  }
}

export default defineConfig(({ command }) => {
  const isDev = command === 'serve'

  return {
    // 本地开发用根路径，打包部署用 /zsxg/（GitHub Pages 项目站点规则）
    base: isDev ? '/' : '/zsxg/',
    server: {
      host: '0.0.0.0',
      port: 5173,
    },
    optimizeDeps: {
      include: ['three'],
      // lucide-vue-next 包的 .map 文件为空，dev 预打包会解析失败，交给浏览器原生 ESM 处理
      exclude: ['lucide-vue-next'],
    },
    build: {
      sourcemap: false,
      assetsInlineLimit: 4096,
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks: {
            vue: ['vue', 'vue-router'],
          },
        },
      },
    },
    plugins: [vue(), spaFallback()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
  }
})
