import { loadEnv } from 'vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

/** Adds a Content-Security-Policy to the built page (the dev server needs inline scripts). */
function contentSecurityPolicy(apiBaseUrl: string): Plugin {
  const policy = [
    "default-src 'self'",
    "script-src 'self'",
    "style-src 'self'",
    "img-src 'self' data:",
    `connect-src 'self' ${apiBaseUrl}`.trim(),
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: policy }, injectTo: 'head-prepend' },
    ],
  };
}

export default defineConfig(({ mode }) => {
  const apiBaseUrl = loadEnv(mode, process.cwd()).VITE_API_BASE_URL ?? '';
  return {
    plugins: [react(), contentSecurityPolicy(apiBaseUrl)],
    server: {
      port: 3000,
      strictPort: true,
      // The trailing slash keeps the page route /tasks/:id/edit out of the proxy
      proxy: { '/task/': 'http://127.0.0.1:8080' },
    },
    preview: { port: 3000, strictPort: true },
    build: { outDir: 'build' },
    test: { environment: 'jsdom', setupFiles: './src/test/setup.ts' },
  };
});
