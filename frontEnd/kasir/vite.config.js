import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Port berbeda dari customer (5173) agar keduanya bisa berjalan bersamaan.
export default defineConfig({ plugins: [react()], server: { port: 5174 } })
