import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    watch: {
      // 忽略编辑器/代理写入时产生的临时目录与锁文件，避免 EBUSY 导致 watcher 崩溃
      ignored: ['**/.AGENTS.md.*', '**/*.tmpdir/**', '**/.dsh-meow/**', '**/.preview/**', '**/dist/**'],
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 4173,
  },
  build: {
    // ICONS 全量收录 @lucide/vue 的 2212 个规范图标（用户要求全部导入），主包约 1 MB 属预期
    chunkSizeWarningLimit: 1200,
  },
})
