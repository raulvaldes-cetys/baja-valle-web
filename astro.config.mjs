// @ts-check
import { defineConfig, envField } from 'astro/config';

import node from '@astrojs/node';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  // Detrás del ingress HTTPS de Container Apps: sin esto la URL queda en http y checkOrigin rechaza los formularios
  security: {
    allowedDomains: [{ hostname: '**.azurecontainerapps.io', protocol: 'https' }],
  },
  env: {
    schema: {
      API_URL: envField.string({ context: 'server', access: 'secret', url: true }),
    },
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
