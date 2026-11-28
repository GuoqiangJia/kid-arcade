import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

const page = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// 多入口：每个游戏一个独立 HTML / 独立 URL，方便搜索引擎单独收录。
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        home: page('./index.html'),
        words: page('./games/words/index.html'),
        math: page('./games/math/index.html'),
        hanzi: page('./games/hanzi/index.html'),
      },
    },
  },
})
