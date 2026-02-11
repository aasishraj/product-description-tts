import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-vue'],
  manifest: {
    name: 'Product Voice — Listen to Product Details',
    description:
      'Listen to e-commerce product descriptions, return policies, and more in your preferred Indian language.',
    permissions: ['storage', 'activeTab'],
    host_permissions: [
      'https://api.firecrawl.dev/*',
      'https://api.sarvam.ai/*',
    ],
  },
});
