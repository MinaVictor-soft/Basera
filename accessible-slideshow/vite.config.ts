/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// Relative base so the app works from any static host path (e.g. GitHub Pages).
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      // "prompt": a new version never reloads the page by itself.
      // An unexpected reload would reset a screen reader user's position.
      registerType: 'prompt',
      includeAssets: ['icons/*.png'],
      manifest: {
        name: 'صانع عرض الصور',
        short_name: 'عروض الصور',
        description:
          'حوّل صورك وملفًا صوتيًا إلى فيديو عرض شرائح. مصمم لمستخدمي قارئ الشاشة. يعمل على جهازك دون حساب.',
        lang: 'ar',
        dir: 'rtl',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#f4f7f7',
        theme_color: '#0a5c5c',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,svg,webmanifest}'],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
