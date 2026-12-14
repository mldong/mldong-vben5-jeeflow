import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ant-design:product-outlined',
      keepAlive: true,
      order: 1010,
      title: $t('page.wf.title'),
      perms: ['admin', 'wf:manager'],
      component: 'BasicLayout',
    },
    name: 'wf:manager',
    path: '/wf/manager',
    children: [
      {
        name: 'wf:processDesign',
        path: '/wf/process-design/index',
        component: () => import('#/views/wf-jeeflow/design.vue'),
        meta: {
          icon: 'ant-design:highlight-outlined',
          title: $t('page.wf.processDesign'),
          order: 200,
          perms: ['admin', 'wf:processDesign'],
          component: '/wf/process-design/index',
        },
      },
      {
        name: 'wf:processDefine',
        path: '/wf/process-define/index',
        component: () => import('#/views/wf-jeeflow/define.vue'),
        meta: {
          title: $t('page.wf.processDefine'),
          icon: 'ant-design:container-outlined',
          order: 210,
          perms: ['admin', 'wf:processDefine'],
          component: '/wf/process-define/index',
        },
      },
      {
        name: 'wf:processDesign:listByType',
        path: '/wf/process-instance/apply-list',
        component: () => import('#/views/wf-jeeflow/apply-list.vue'),
        meta: {
          title: $t('page.wf.applyList'),
          icon: 'ant-design:plus-circle-outlined',
          order: 220,
          perms: ['admin', 'wf:processDesign:listByType'],
          component: '/wf/process-instance/apply-list',
        },
      },
      {
        name: 'wf:processInstance',
        path: '/wf/process-instance/index',
        component: () => import('#/views/wf-jeeflow/instance.vue'),
        meta: {
          title: $t('page.wf.processInstance'),
          icon: 'ant-design:form-outlined',
          order: 230,
          perms: ['admin', 'wf:processInstance'],
          component: '/wf/process-instance/index',
        },
      },
      {
        name: 'wf:processTask:todoList',
        path: '/wf/process-task/todo',
        component: () => import('#/views/wf-jeeflow/todo.vue'),
        meta: {
          title: $t('page.wf.todoList'),
          icon: 'ant-design:mail-outlined',
          order: 240,
          perms: ['admin', 'wf:processTask:todoList'],
          component: '/wf/process-task/todo',
        },
      },
      {
        name: 'wf:processTask:doneList',
        path: '/wf/process-task/done',
        component: () => import('#/views/wf-jeeflow/done.vue'),
        meta: {
          title: $t('page.wf.doneList'),
          icon: 'ant-design:read-outlined',
          order: 250,
          perms: ['admin', 'wf:processTask:doneList'],
          component: '/wf/process-task/done',
        },
      },
      {
        name: 'wf:processInstance:ccList',
        path: '/wf/process-instance/cc-list',
        component: () => import('#/views/wf-jeeflow/cc.vue'),
        meta: {
          title: $t('page.wf.ccList'),
          icon: 'ant-design:copy-outlined',
          order: 260,
          perms: ['admin', 'wf:processInstance:ccList'],
          component: '/wf/process-instance/cc-list',
          // JfCcListPage 打开详情即调 updateCCStatus，门面按 wf:{action} 严格判权、无 OR 别名
          btns: {
            'wf:processInstance:updateCCStatus': $t(
              'page.btn.wfProcessInstanceUpdateCCStatus',
            ),
          },
        },
      },
      {
        name: 'wf:processSurrogate',
        path: '/wf/process-surrogate/index',
        component: () => import('#/views/wf-jeeflow/surrogate.vue'),
        meta: {
          title: $t('page.wf.surrogate'),
          icon: 'ant-design:swap-outlined',
          order: 270,
          perms: ['admin', 'wf:processSurrogate'],
          component: '/wf/process-surrogate/index',
        },
      },
    ],
  },
];
export default routes;
