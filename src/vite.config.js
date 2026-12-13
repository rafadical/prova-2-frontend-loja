import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

// Uma entrada por view (página do Vite). O build vai para ../public, que no Docker é o public-volume
const VIEWS = ['index', '404', 'login', 'produtos', 'perfil', 'imagem', 'meus-produtos', 'lojas', 'seguindo', 'busca', 'chat']

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    // Modo HMR (container nodevitehmr, perfil dev): repassa a API e o websocket ao Node, como o Nginx faz
    server: {
        proxy: {
            '/api': 'http://nodeweb_host:3000',
            '/socket.io': { target: 'http://nodewebsocket_host:3001', ws: true }
        }
    },
    build: {
        outDir: '../public',
        emptyOutDir: true,
        rollupOptions: {
            input: Object.fromEntries(VIEWS.map((view) => [view, fileURLToPath(new URL(`./resources/${view}.html`, import.meta.url))]))
        }
    }
})
