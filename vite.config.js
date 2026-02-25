import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
    plugins: [
        react(),
        VitePWA({
            registerType: 'autoUpdate',
            includeAssets: ['invoice.svg'],
            manifest: {
                name: 'Simple Invoice',
                short_name: 'Invoice',
                description: 'Orders, invoices, and revenue tracking',
                theme_color: '#059669',
                background_color: '#f9fafb',
                display: 'standalone',
                icons: [
                    {
                        src: '/invoice.svg',
                        sizes: 'any',
                        type: 'image/svg+xml',
                        purpose: 'any maskable',
                    },
                ],
            },
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
            },
        }),
    ],
});
