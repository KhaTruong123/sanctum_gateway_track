import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, './src/index.ts'),
      name: 'PayFlow',
      formats: ['umd', 'es'],
      fileName: (format) => `payflow-widget.${format}.js`,
    },
    rollupOptions: {
      // Externalize peer dependencies that should not be bundled
      external: [],
      output: {
        // Bundle everything for standalone widget
        globals: {},
        assetFileNames: (assetInfo) => {
          if (assetInfo.name === 'style.css') {
            return 'payflow-widget.css';
          }
          return assetInfo.name || '';
        },
      },
    },
    // Optimize for production
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    // Source maps for debugging
    sourcemap: true,
  },
  // Development server config
  server: {
    port: 3001,
    open: true,
  },
});
