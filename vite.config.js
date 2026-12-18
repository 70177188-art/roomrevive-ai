import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// Relative base ensures assets resolve cleanly on Vercel, GitHub Pages, or subpaths.
export default defineConfig({
  base: './',
  plugins: [react()],
});
