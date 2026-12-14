import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/* base './' lets the built admin be hosted in any folder, e.g. https://josydes.com/admin/ */
export default defineConfig({
  base: './',
  plugins: [react()],
});
