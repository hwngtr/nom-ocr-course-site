import { defineConfig } from 'vite'
import { foldkit } from '@foldkit/vite-plugin'

/* Production keeps fonts as separate hashed files. Vite's default 4 KB inline
   limit leaves the CSS at ~78 KB instead of 1.5 MB: the old blanket inline
   limit base64-embedded all 20 KaTeX faces in woff2, woff and ttf, so every
   reader downloaded 1.4 MB of duplicate font data before first paint. The
   vault build (`--mode vault`) still inlines every asset so inline-dist.mjs
   can ship one self-contained HTML. */
export default defineConfig(({ mode }) => ({
  plugins: [foldkit()],
  base: './',
  build: {
    target: 'es2022',
    assetsInlineLimit: mode === 'vault' ? 100000000 : 4096,
    cssCodeSplit: false,
  },
}))
