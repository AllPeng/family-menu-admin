import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const proxyTarget = env.VITE_PROXY_TARGET || 'http://localhost:8080'

  return {
    plugins: [vue()],
    server: {
      proxy: {
        // 开发环境将 /api 开头的请求代理到后端服务，后端接口前缀为 /api/v1
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  }
})
