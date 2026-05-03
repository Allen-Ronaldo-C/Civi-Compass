import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@pages': path.resolve(__dirname, './src/pages'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@context': path.resolve(__dirname, './src/context'),
      '@services': path.resolve(__dirname, './src/services'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@styles': path.resolve(__dirname, './src/styles'),
      '@lib': path.resolve(__dirname, './src/lib'),
    },
  },
  build: {
    chunkSizeWarningLimit: 1000,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Split vendor libraries for better caching
          if (id.includes('node_modules')) {
            // React ecosystem
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'react-vendor';
            }
            // Animation and UI libraries
            if (id.includes('framer-motion') || id.includes('lucide')) {
              return 'ui-vendor';
            }
            // Firebase and cloud services
            if (id.includes('firebase') || id.includes('@google')) {
              return 'firebase-vendor';
            }
            // Translation libraries
            if (id.includes('i18next') || id.includes('react-i18next')) {
              return 'i18n-vendor';
            }
            // Other utilities
            if (id.includes('dompurify') || id.includes('canvas-confetti') || id.includes('jspdf')) {
              return 'utils-vendor';
            }
            return 'vendor';
          }
          
          // Split app modules by feature
          if (id.includes('/pages/')) {
            if (id.includes('HomePage')) return 'home-page';
            if (id.includes('SimulationPage')) return 'simulation-page';
          }
          if (id.includes('/components/')) {
            if (id.includes('SimulationEngine')) return 'simulation-engine';
            if (id.includes('AIChat')) return 'ai-chat';
            if (id.includes('Header')) return 'header';
          }
        },
        chunkFileNames: 'js/[name]-[hash].js',
        assetFileNames: (assetInfo) => {
          if (/\.(mp4|webm|ogg|mp3|wav|flac|aac)$/.test(assetInfo.name || '')) {
            return `media/[name]-[hash][extname]`;
          }
          if (/\.(png|jpe?g|gif|svg|ico|webp)$/.test(assetInfo.name || '')) {
            return `images/[name]-[hash][extname]`;
          }
          if (/\.css$/.test(assetInfo.name || '')) {
            return `css/[name]-[hash][extname]`;
          }
          return `assets/[name]-[hash][extname]`;
        },
      },
    },
    // Enable source maps for debugging
    sourcemap: true,
    // Minify CSS
    cssMinify: true,
    // Target modern browsers for better performance
    target: 'esnext',
  },
  server: {
    // Enable HMR
    hmr: true,
  },
  preview: {
    port: 4173,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    include: ['src/__tests__/**/*.{test,spec}.{ts,tsx}'],
  },
  // Define global constants for build optimization
  define: {
    __DEV__: JSON.stringify(process.env.NODE_ENV === 'development'),
  },
})
