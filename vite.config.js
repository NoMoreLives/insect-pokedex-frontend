import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // The port is fixed because Laravel only answers pages from known addresses
  // (server/api/config/cors.php).
  // 127.0.0.1 rather than localhost: on macOS localhost binds IPv6 only, and the
  // phone's `adb reverse` tunnel arrives on IPv4.
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  plugins: [vue()],
})
