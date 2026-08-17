import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig(({ mode }) => {
  const base = mode === 'github' ? '/lian-yixia-app/' : '/'
  return {
    base,
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: '练一下 ♡',
          short_name: '练一下',
          description: '属于你的私人训练小本本',
          theme_color: '#f8f3e9',
          background_color: '#f8f3e9',
          display: 'standalone',
          start_url: base,
          scope: base,
          orientation: 'portrait',
          icons: [
            { src: `${base}icon.svg`, sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }
          ]
        },
        workbox: { navigateFallback: `${base}index.html` }
      })
    ]
  }
})
