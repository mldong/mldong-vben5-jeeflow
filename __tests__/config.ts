/**
 * 测试配置
 * 按 app 区分配置，通过 symlink 或复制使用
 */

export type AppKey = 'web-antd' | 'web-antdv-next' | 'web-ele' | 'web-naive';
export type UiFramework = 'antd' | 'element-plus' | 'naive-ui';

export interface AppConfig {
  baseUrl: string;
  name: string;
  uiFramework: UiFramework;
}

export interface AccountConfig {
  password: string;
  username: string;
}

export const config: {
  accounts: Record<string, AccountConfig>;
  app: AppKey;
  apps: Record<AppKey, AppConfig>;
  modules: Record<string, string>;
} = {
  // 当前激活的 app
  app: 'web-antd',

  // 各 app 的配置
  apps: {
    'web-antd': {
      baseUrl: 'http://localhost:5666',
      name: 'Vben Admin Antd',
      uiFramework: 'antd',
    },
    'web-antdv-next': {
      baseUrl: 'http://localhost:5999',
      name: 'Vben Admin Antdv Next',
      uiFramework: 'antd',
    },
    'web-ele': {
      baseUrl: 'http://localhost:5777',
      name: 'Vben Admin Element Plus',
      uiFramework: 'element-plus',
    },
    'web-naive': {
      baseUrl: 'http://localhost:5888',
      name: 'Vben Admin Naive UI',
      uiFramework: 'naive-ui',
    },
  },

  // 测试账号
  accounts: {
    admin: { password: '123456', username: 'admin' },
    superAdmin: { password: '123456', username: 'superAdmin' },
  },

  // 模块路径映射
  modules: {
    post: '/sys/post/index',
    role: '/sys/role/index',
    user: '/sys/user/index',
    dept: '/sys/dept/index',
    dict: '/sys/dict/index',
  },
};
