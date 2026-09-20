import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ant-design:cloud-outlined',
      keepAlive: true,
      order: 1010,
      title: $t('page.dev.title'),
      perms: ['admin', 'dev:manager'],
      component: 'BasicLayout',
    },
    name: 'dev:manager',
    path: '/dev/manager',
    children: [
      {
        meta: {
          icon: 'ant-design:group-outlined',
          title: $t('page.dev.schemaGroup'),
          order: 10,
          perms: ['admin', 'dev:schemaGroup'], // 拥有权限码才能访问
          component: '/dev/schema-group/index',
          btns: {
            'dev:schemaGroup:page': $t('page.btn.devSchemaGroupPage'),
            'dev:schemaGroup:detail': $t('page.btn.devSchemaGroupDetail'),
            'dev:schemaGroup:save': $t('page.btn.devSchemaGroupSave'),
            'dev:schemaGroup:update': $t('page.btn.devSchemaGroupUpdate'),
            'dev:schemaGroup:remove': $t('page.btn.devSchemaGroupRemove'),
          },
        },
        name: 'dev:schemaGroup',
        path: '/dev/schema-group/index',
        component: () => import('#/views/dev/schema-group/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:database-outlined',
          title: $t('page.dev.schema'),
          order: 20,
          perms: ['admin', 'dev:schema'], // 拥有权限码才能访问
          component: '/dev/schema/index',
          btns: {
            'dev:schema:page': $t('page.btn.devSchemaPage'),
            'dev:schema:detail': $t('page.btn.devSchemaDetail'),
            'dev:schema:save': $t('page.btn.devSchemaSave'),
            'dev:schema:update': $t('page.btn.devSchemaUpdate'),
            'dev:schema:remove': $t('page.btn.devSchemaRemove'),
            'dev:schema:importTable': $t('page.btn.devSchemaImportTable'),
            'dev:schema:getByTableName': $t('page.btn.devSchemaGetByTableName'),
            'dev:schema:updateDesigner': $t('page.btn.devSchemaUpdateDesigner'),
            'dev:schemaField:page': $t('page.btn.devSchemaFieldPage'),
            'dev:schemaField:detail': $t('page.btn.devSchemaFieldDetail'),
            'dev:schemaField:save': $t('page.btn.devSchemaFieldSave'),
            'dev:schemaField:update': $t('page.btn.devSchemaFieldUpdate'),
            'dev:schemaField:remove': $t('page.btn.devSchemaFieldRemove'),
            'dev:schemaField:updateSort': $t(
              'page.btn.devSchemaFieldUpdateSort',
            ),
            'dev:schema:updateSearchFormKeys': $t(
              'page.btn.devSchemaUpdateSearchFormKeys',
            ),
            'dev:schema:updateListKeys': $t('page.btn.devSchemaUpdateListKeys'),
          },
        },
        name: 'dev:schema',
        path: '/dev/schema/index',
        component: () => import('#/views/dev/schema/index.vue'),
      },
      {
        meta: {
          title: $t('page.dev.formDesigner'),
          hideInMenu: true,
          activePath: '/dev/schema/index',
          ignoreAccess: true,
        },
        name: 'dev:schema:designer',
        path: '/dev/schema/designer',
        component: () => import('#/views/dev/schema/schema-designer.vue'),
      },
    ],
  },
];

export default routes;
