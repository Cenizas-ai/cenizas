import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { BOOT_CSS, LOGO_CSS, bootLoaderMarkup } from './src/brand/logo.js';

/** Injects the animated CENIZAS logo loader so it paints before the JS bundle downloads. */
const bootLoader = () => ({
  name: 'cenizas-boot-loader',
  transformIndexHtml(html) {
    return html
      .replace('</head>', `<style id="cz-logo-css">${LOGO_CSS}${BOOT_CSS}</style></head>`)
      .replace('<div id="root"></div>', `${bootLoaderMarkup()}<div id="root"></div>`);
  },
});

const API = process.env.VITE_DEV_API || 'http://localhost:5000';

export default defineConfig({
  plugins: [react(), tailwindcss(), bootLoader()],
  server: {
    port: 5173,
    proxy: { '/api': API, '/uploads': API, '/sitemap.xml': API },
  },
  build: {
    chunkSizeWarningLimit: 700, // three.js (3D Zen) is its own lazily loaded chunk
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (!id.includes('node_modules')) return undefined;
          if (/react-dom|react-router|[\/]react[\/]|scheduler/.test(id)) return 'react';
          if (id.includes('framer-motion') || id.includes('motion-')) return 'motion';
          if (id.includes('marked') || id.includes('dompurify')) return 'markdown';
          return undefined;
        },
      },
    },
  },
});
