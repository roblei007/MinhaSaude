import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  // Caminhos relativos: o site funciona na raiz ou em uma subpasta da hospedagem.
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'MinhaSaúde',
        short_name: 'MinhaSaúde',
        description: 'Acompanhamento pessoal de saúde em uma linha do tempo',
        lang: 'pt-BR',
        display: 'standalone',
        theme_color: '#030a17',
        background_color: '#030a17',
        icons: [
          { src: 'icone-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
