import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

/**
 * 组件库构建配置（仅打包 src/library.ts 及其依赖的组件、composables、样式）。
 * 预览宣传站（src/playground、src/App.vue、src/main.ts、index.html、public/）不参与构建与发布。
 */
export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    copyPublicDir: false,
    lib: {
      entry: fileURLToPath(new URL('./src/library.ts', import.meta.url)),
      formats: ['es'],
      fileName: 'index',
      cssFileName: 'style',
    },
    rollupOptions: {
      // 依赖由使用方提供，不打进产物
      external: ['vue', '@lucide/vue', /^vue\//, /^@lucide\/vue\//],
    },
    chunkSizeWarningLimit: 2000,
  },
})
