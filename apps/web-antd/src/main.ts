import { initPreferences, updatePreferences } from '@vben/preferences';
import { unmountGlobalLoading } from '@vben/utils';

import { overridesPreferences, preferencesExtension } from './preferences';
import { applyCachedSiteConfig, refreshSiteConfig } from './store/site';

/**
 * 应用初始化完成之后再进行页面加载渲染
 */
async function initApplication() {
  // name用于指定项目唯一标识
  // 用于区分不同项目的偏好设置以及存储数据的key前缀以及其他一些需要隔离的数据
  const env = import.meta.env.PROD ? 'prod' : 'dev';
  const appVersion = import.meta.env.VITE_APP_VERSION;
  const namespace = `${import.meta.env.VITE_APP_NAMESPACE}-${appVersion}-${env}`;

  // app偏好设置初始化
  await initPreferences({
    extension: preferencesExtension,
    namespace,
    overrides: overridesPreferences,
  });
  await applyCachedSiteConfig();

  // 缓存偏好优先级高于 overrides：只改 overrides 对已有缓存的浏览器不生效。
  // 页面过渡会卡 fade-slide 起点致内容空白，这里每次启动强制关闭（见 preferences.ts）。
  updatePreferences({ transition: { enable: false } });

  // 启动应用并挂载
  // vue应用主要逻辑及视图
  const { bootstrap } = await import('./bootstrap');
  await bootstrap(namespace);
  void refreshSiteConfig();
  // 移除并销毁loading
  unmountGlobalLoading();
}

initApplication();
