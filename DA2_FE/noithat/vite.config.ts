import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// https://vitejs.dev/config/
export default defineConfig({
    // https://www.youtube.com/watch?v=N4yUiQiTvwU
    // lối callAPI
    server: {
        proxy: {
            '/api': 'http://localhost:8080',
        },
    },
    plugins: [react()],
    resolve: {
        alias: {
            '~': '/src',
        },
    },
    css: {
        modules: {
            generateScopedName: '[name]__[local]___[hash:base64:5]',
        },
        preprocessorOptions: {
            scss: {
                api: 'modern-compiler', // or "modern", "legacy"
                importers: [
                    // ...
                ],
            },
        },
    },
});
