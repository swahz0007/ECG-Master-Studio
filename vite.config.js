import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
    // 项目根目录
    root: '.',

    // 开发服务器配置
    server: {
        port: 3000,
        open: true, // 自动打开浏览器
        cors: true
    },

    // 构建配置
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        // 生成 sourcemap 便于调试
        sourcemap: true,
        rollupOptions: {
            input: {
                main: resolve(__dirname, 'index.html')
            }
        }
    },

    // 解析配置
    resolve: {
        alias: {
            '@': resolve(__dirname, 'src'),
            '@js': resolve(__dirname, 'js'),
            '@css': resolve(__dirname, 'css')
        }
    },

    // 静态资源处理
    publicDir: 'public'
})
