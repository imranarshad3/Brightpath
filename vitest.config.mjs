import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { transformWithOxc } from 'vite';
import { defineConfig } from 'vitest/config';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function jsAsJsxPlugin() {
  return {
    name: 'brightpath-js-jsx',
    enforce: 'pre',
    async transform(code, id) {
      const cleanId = id.split('?')[0];
      if (!cleanId.endsWith('.js') || cleanId.includes('/node_modules/')) {
        return null;
      }
      return transformWithOxc(code, cleanId, {
        lang: 'jsx',
        jsx: { runtime: 'automatic' },
      });
    },
  };
}

export default defineConfig({
  plugins: [jsAsJsxPlugin()],
  oxc: {
    jsx: { runtime: 'automatic' },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
      'server-only': path.resolve(__dirname, 'tests/helpers/serverOnlyStub.js'),
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
  },
});
