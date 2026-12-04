import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base => works from https://<user>.github.io/<repo>/ without config changes.
  base: './',
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: true,
    // Allow the cloud preview hostname without hard-coding it into tracked config.
    allowedHosts: ['.agent37.app', '.style.dev', '.freebuff.site', 'localhost', '127.0.0.1'],
  },
  build: {
    target: 'esnext',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
});
