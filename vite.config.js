import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Base path defaults to '/' locally and can be overridden via VITE_BASE_PATH
// (e.g., '/zoning-services-portal/') for GitHub Pages project repositories.
export default defineConfig({
  plugins: [react()],
  base: process.env.VITE_BASE_PATH || '/zoning-office/',
});
