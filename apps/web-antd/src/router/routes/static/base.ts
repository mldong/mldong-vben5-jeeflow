import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ant-design:user-outlined',
      keepAlive: true,
      order: 1,
      title: '个人中心',
      ignoreSync: true,
      component: 'BasicLayout',
    },
    name: 'personal:manager',
    path: '/personal/manager',
    children: [
      {
        meta: {
          icon: 'ant-design:user-switch-outlined',
          title: '个人中心',
          ignoreSync: true,
          component: '/sys/personal/index',
        },
        name: 'sys:personal',
        path: '/sys/personal/index',
        component: () => import('#/views/sys/personal/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:message-outlined',
          title: '消息中心',
          ignoreSync: true,
          component: '/sys/message/index',
        },
        name: 'sys:message',
        path: '/sys/message/index',
        component: () => import('#/views/sys/message/index.vue'),
      },
    ],
  },
];

export default routes;
