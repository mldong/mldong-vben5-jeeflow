import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {
      nitroMock: false,
    },
    vite: {
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // mock代理目标地址
            // target: 'http://127.0.0.1:4523/m1/3323228-2823297-default',
            target: 'http://127.0.0.1:18080',
            ws: true,
          },
        },
      },
    },
  };
});
