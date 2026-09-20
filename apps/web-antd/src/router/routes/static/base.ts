import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ant-design:user-outlined',
      keepAlive: true,
      order: 1,
      title: $t('page.auth.profile'),
      ignoreSync: true,
      component: 'BasicLayout',
    },
    name: 'personal:manager',
    path: '/personal/manager',
    children: [
      {
        meta: {
          icon: 'ant-design:user-switch-outlined',
          title: $t('page.auth.profile'),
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
          title: $t('page.message.title'),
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
