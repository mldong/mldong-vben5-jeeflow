import { defineConfig } from '@vben/vite-config';

export default defineConfig(async () => {
  return {
    application: {},
    vite: {
      server: {
        proxy: {
          '/api': {
            changeOrigin: true,
            rewrite: (path) => path.replace(/^\/api/, ''),
            // 根据项目实际情况，代理目标地址修改为业务的真实接口
            target: 'https://apifox-plus.mldong.com/m1/3323228-2823297-default',
            ws: true,
          },
        },
      },
    },
  };
});
