import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { portfolioStudioPlugin } from './vite-plugin-portfolio-studio';

export default defineConfig({
  plugins: [react(), tailwindcss(), portfolioStudioPlugin()],
});
