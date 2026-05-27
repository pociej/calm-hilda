import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-solid'],
  manifest: {
    name: 'Calm Hilda',
    description: 'Replace audio elements with custom sounds or disable them.',
    permissions: ['storage'],
  },
});
