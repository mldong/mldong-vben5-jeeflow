import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ant-design:setting-outlined',
      keepAlive: true,
      order: 1000,
      title: '系统设置',
    },
    name: 'sys:manager',
    path: '/sys/manager',
    children: [
      {
        meta: {
          icon: 'ant-design:user-outlined',
          title: '用户管理',
          perms: ['admin', 'sys:user:index'], // 拥有权限码才能访问
        },
        name: 'sys:user:index',
        path: '/sys/user/index',
        component: () => import('#/views/sys/user/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:team-outlined',
          title: '角色管理',
          // authority: ['admin'], // 拥有admin角色才能访问
          perms: ['admin', 'sys:role:index'], // 拥有权限码才能访问
        },
        name: 'sys:role:index',
        path: '/sys/role/index',
        component: () => import('#/views/sys/role/index.vue'),
      },
    ],
  },
];

export default routes;
