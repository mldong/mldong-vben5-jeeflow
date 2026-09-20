import type { RouteRecordRaw } from 'vue-router';

import { BasicLayout } from '#/layouts';
import { $t } from '#/locales';

const routes: RouteRecordRaw[] = [
  {
    component: BasicLayout,
    meta: {
      icon: 'ant-design:setting-outlined',
      keepAlive: true,
      order: 1000,
      title: $t('page.sys.title'),
      perms: ['admin', 'sys:manager'],
      component: 'BasicLayout',
    },
    name: 'sys:manager',
    path: '/sys/manager',
    children: [
      {
        meta: {
          icon: 'ant-design:user-outlined',
          title: $t('page.sys.user'),
          order: 10,
          perms: ['admin', 'sys:user'], // 拥有权限码才能访问
          component: '/sys/user/index',
          btns: {
            'sys:user:page': $t('page.btn.sysUserPage'),
            'sys:user:detail': $t('page.btn.sysUserDetail'),
            'sys:user:save': $t('page.btn.sysUserSave'),
            'sys:user:update': $t('page.btn.sysUserUpdate'),
            'sys:user:remove': $t('page.btn.sysUserRemove'),
            'sys:playUser': $t('page.btn.sysPlayUser'),
            'sys:user:resetPassword': $t('page.btn.sysUserResetPassword'),
            'sys:user:grantRole': $t('page.btn.sysUserGrantRole'),
            'sys:user:locked': $t('page.btn.sysUserLocked'),
            'sys:user:unLocked': $t('page.btn.sysUserUnLocked'),
          },
        },
        name: 'sys:user',
        path: '/sys/user/index',
        component: () => import('#/views/sys/user/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:cloud-server-outlined',
          title: $t('page.sys.onlineUser'),
          order: 15,
          perms: ['admin', 'sys:user:onlineUserList'], // 拥有权限码才能访问
          component: '/sys/user/online-user-list',
          btns: {
            'btn:onlineUser:detail': $t('page.btn.onlineUserDetail'),
            'sys:user:logoutByLoginId': $t('page.btn.sysUserLogoutByLoginId'),
            'sys:user:kickoutByLoginId': $t('page.btn.sysUserKickoutByLoginId'),
            'sys:user:logoutByTokenValue': $t(
              'page.btn.sysUserLogoutByTokenValue',
            ),
            'sys:user:kickoutByTokenValue': $t(
              'page.btn.sysUserKickoutByTokenValue',
            ),
          },
        },
        name: 'sys:user:onlineUserList',
        path: '/sys/user/online-user-list',
        component: () => import('#/views/sys/user/online-user-list.vue'),
      },
      {
        meta: {
          icon: 'ant-design:team-outlined',
          title: $t('page.sys.role'),
          order: 20,
          perms: ['admin', 'sys:role'], // 拥有权限码才能访问
          component: '/sys/role/index',
          btns: {
            'sys:role:page': $t('page.btn.sysRolePage'),
            'sys:role:detail': $t('page.btn.sysRoleDetail'),
            'sys:role:save': $t('page.btn.sysRoleSave'),
            'sys:role:update': $t('page.btn.sysRoleUpdate'),
            'sys:role:remove': $t('page.btn.sysRoleRemove'),
            'sys:rbac:saveRoleMenu': $t('page.btn.sysRbacSaveRoleMenu'),
            'sys:rbac:userListByRoleId': $t('page.btn.sysRbacUserListByRoleId'),
            'sys:rbac:saveUserRole': $t('page.btn.sysRbacSaveUserRole'),
            'sys:rbac:userListExcludeRoleId': $t(
              'page.btn.sysRbacUserListExcludeRoleId',
            ),
            'sys:rbac:removeUserRole': $t('page.btn.sysRbacRemoveUserRole'),
            'sys:role:grantDataScope': $t('page.btn.sysRoleGrantDataScope'),
          },
        },
        name: 'sys:role',
        path: '/sys/role/index',
        // @ts-expect-error - vue-tsc 无法解析 #/ 别名下的 .vue 模块声明(运行时正常)
        component: () => import('#/views/sys/role/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:menu-outlined',
          title: $t('page.sys.menu'),
          order: 30,
          perms: ['admin', 'sys:menu'], // 拥有权限码才能访问
          component: '/sys/menu/index',
          btns: {
            'sys:menu:list': $t('page.btn.sysMenuList'),
            'sys:menu:tree': $t('page.btn.sysMenuTree'),
            'sys:menu:detail': $t('page.btn.sysMenuDetail'),
            'sys:menu:save': $t('page.btn.sysMenuSave'),
            'sys:menu:update': $t('page.btn.sysMenuUpdate'),
            'sys:menu:remove': $t('page.btn.sysMenuRemove'),
          },
        },
        name: 'sys:menu',
        path: '/sys/menu/index',
        // @ts-expect-error - vue-tsc 无法解析 #/ 别名下的 .vue 模块声明(运行时正常)
        component: () => import('#/views/sys/menu/index.vue'),
      },
      {
        name: 'sys:routelist',
        path: '/sys/menu/routelist',
        component: () => import('#/views/sys/menu/route-make-list.vue'),
        meta: {
          title: $t('page.sys.routeList'),
          order: 40,
          icon: 'ant-design:branches-outlined',
          perms: ['admin', 'sys:routelist'],
          component: '/sys/menu/route-make-list',
          btns: {
            'sys:menu:syncRoute': $t('page.btn.sysMenuSyncRoute'),
            'btn:route:config': $t('page.btn.routeConfig'),
            'btn:copy:idAndPidData': $t('page.btn.copyIdAndPidData'),
            'btn:copy:antTreData': $t('page.btn.copyAntTreData'),
          },
        },
      },
      {
        meta: {
          icon: 'ant-design:deployment-unit-outlined',
          title: $t('page.sys.dept'),
          order: 50,
          perms: ['admin', 'sys:dept'], // 拥有权限码才能访问
          component: '/sys/dept/index',
          btns: {
            'sys:dept:list': $t('page.btn.sysDeptList'),
            'sys:dept:tree': $t('page.btn.sysDeptTree'),
            'sys:dept:detail': $t('page.btn.sysDeptDetail'),
            'sys:dept:save': $t('page.btn.sysDeptSave'),
            'sys:dept:update': $t('page.btn.sysDeptUpdate'),
            'sys:dept:remove': $t('page.btn.sysDeptRemove'),
            'sys:dept:autoSort': $t('page.btn.sysDeptAutoSort'),
            'sys:dept:updateSort': $t('page.btn.sysDeptUpdateSort'),
          },
        },
        name: 'sys:dept',
        path: '/sys/dept/index',
        component: () => import('#/views/sys/dept/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:project-outlined',
          title: $t('page.sys.post'),
          order: 60,
          perms: ['admin', 'sys:post'], // 拥有权限码才能访问
          component: '/sys/post/index',
          btns: {
            'sys:post:page': $t('page.btn.sysPostPage'),
            'sys:post:detail': $t('page.btn.sysPostDetail'),
            'sys:post:save': $t('page.btn.sysPostSave'),
            'sys:post:update': $t('page.btn.sysPostUpdate'),
            'sys:post:remove': $t('page.btn.sysPostRemove'),
          },
        },
        name: 'sys:post',
        path: '/sys/post/index',
        component: () => import('#/views/sys/post/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:database-outlined',
          title: $t('page.sys.dict'),
          order: 70,
          perms: ['admin', 'sys:dict'], // 拥有权限码才能访问
          component: '/sys/dict/index',
          btns: {
            'sys:dict:page': $t('page.btn.sysDictPage'),
            'sys:dict:detail': $t('page.btn.sysDictDetail'),
            'sys:dict:save': $t('page.btn.sysDictSave'),
            'sys:dict:update': $t('page.btn.sysDictUpdate'),
            'sys:dict:remove': $t('page.btn.sysDictRemove'),
            'sys:dictItem:page': $t('page.btn.sysDictItemPage'),
            'sys:dictItem:detail': $t('page.btn.sysDictItemDetail'),
            'sys:dictItem:save': $t('page.btn.sysDictItemSave'),
            'sys:dictItem:update': $t('page.btn.sysDictItemUpdate'),
            'sys:dictItem:remove': $t('page.btn.sysDictItemRemove'),
            'sys:dict:enumDictList': $t('page.btn.sysDictEnumDictList'),
            'sys:dict:customDictList': $t('page.btn.sysDictCustomDictList'),
            'sys:dict:clearCache': $t('page.btn.sysDictClearCache'),
          },
        },
        name: 'sys:dict',
        path: '/sys/dict/index',
        component: () => import('#/views/sys/dict/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:file-protect-outlined',
          title: $t('page.sys.config'),
          order: 80,
          perms: ['admin', 'sys:config'], // 拥有权限码才能访问
          component: '/sys/config/index',
          btns: {
            'sys:config:page': $t('page.btn.sysConfigPage'),
            'sys:config:detail': $t('page.btn.sysConfigDetail'),
            'sys:config:save': $t('page.btn.sysConfigSave'),
            'sys:config:update': $t('page.btn.sysConfigUpdate'),
            'sys:config:remove': $t('page.btn.sysConfigRemove'),
          },
        },
        name: 'sys:config',
        path: '/sys/config/index',
        component: () => import('#/views/sys/config/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:field-time-outlined',
          title: $t('page.sys.timer'),
          order: 90,
          perms: ['admin', 'sys:timer'], // 拥有权限码才能访问
          component: '/sys/timer/index',
          btns: {
            'sys:timer:page': $t('page.btn.sysTimerPage'),
            'sys:timer:detail': $t('page.btn.sysTimerDetail'),
            'sys:timer:update': $t('page.btn.sysTimerUpdate'),
            'sys:timer:stop': $t('page.btn.sysTimerStop'),
            'sys:timer:start': $t('page.btn.sysTimerStart'),
            'sys:timer:reset': $t('page.btn.sysTimerReset'),
            'sys:timer:executeImmediate': $t(
              'page.btn.sysTimerExecuteImmediate',
            ),
          },
        },
        name: 'sys:timer',
        path: '/sys/timer/index',
        component: () => import('#/views/sys/timer/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:alibaba-outlined',
          title: $t('page.sys.taskQueue'),
          order: 90,
          perms: ['admin', 'sys:task-execution-queue'], // 拥有权限码才能访问
          component: '/sys/task-execution-queue/index',
          btns: {
            'sys:taskExecutionQueue:page': $t(
              'page.btn.sysTaskExecutionQueuePage',
            ),
            'sys:taskExecutionQueue:detail': $t(
              'page.btn.sysTaskExecutionQueueDetail',
            ),
            'sys:taskExecutionQueue:cancelTask': $t(
              'page.btn.sysTaskExecutionQueueCancelTask',
            ),
            'sys:taskExecutionQueue:remove': $t(
              'page.btn.sysTaskExecutionQueueRemove',
            ),
            'sys:taskExecutionHistory:page': $t(
              'page.btn.sysTaskExecutionHistoryPage',
            ),
            'sys:taskExecutionHistory:detail': $t(
              'page.btn.sysTaskExecutionHistoryDetail',
            ),
            'sys:taskExecutionHistory:remove': $t(
              'page.btn.sysTaskExecutionHistoryRemove',
            ),
            'sys:taskExecutionHistory:restore': $t(
              'page.btn.sysTaskExecutionHistoryRestore',
            ),
          },
        },
        name: 'sys:task-execution-queue',
        path: '/sys/task-execution-queue/index',
        // @ts-expect-error - vue-tsc 无法解析 #/ 别名下的 .vue 模块声明(运行时正常)
        component: () => import('#/views/sys/task-execution-queue/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:message-outlined',
          title: $t('page.sys.smsTemplate'),
          order: 80,
          perms: ['admin', 'sys:smsTemplate'],
          component: '/sys/sms-template/index',
          btns: {
            'sys:smsTemplate:page': $t('page.btn.sysSmsTemplatePage'),
            'sys:smsTemplate:detail': $t('page.btn.sysSmsTemplateDetail'),
            'sys:smsTemplate:save': $t('page.btn.sysSmsTemplateSave'),
            'sys:smsTemplate:update': $t('page.btn.sysSmsTemplateUpdate'),
            'sys:smsTemplate:remove': $t('page.btn.sysSmsTemplateRemove'),
            'sys:sms:sendNotification': $t('page.btn.sysSmsSendNotification'),
            'sys:sms:batchSendNotification': $t(
              'page.btn.sysSmsBatchSendNotification',
            ),
          },
        },
        name: 'sys:smsTemplate',
        path: '/sys/sms-template/index',
        component: () => import('#/views/sys/sms-template/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:file-text-outlined',
          title: $t('page.sys.smsLog'),
          order: 81,
          perms: ['admin', 'sys:smsLog'],
          component: '/sys/sms-log/index',
          btns: {
            'sys:smsLog:page': $t('page.btn.sysSmsLogPage'),
            'sys:smsLog:detail': $t('page.btn.sysSmsLogDetail'),
          },
        },
        name: 'sys:smsLog',
        path: '/sys/sms-log/index',
        component: () => import('#/views/sys/sms-log/index.vue'),
      },
      {
        meta: {
          icon: 'ant-design:alert-outlined',
          title: $t('page.sys.log'),
          order: 100,
          perms: ['admin', 'sys:log:manage'], // 拥有权限码才能访问
        },
        name: 'sys:log:manage',
        path: '/sys/log/manage',
        children: [
          {
            meta: {
              icon: 'ant-design:fund-view-outlined',
              title: $t('page.sys.visLog'),
              order: 10,
              perms: ['admin', 'sys:visLog'], // 拥有权限码才能访问
              component: '/sys/vis-log/index',
              btns: {
                'sys:visLog:page': $t('page.btn.sysVisLogPage'),
              },
            },
            name: 'sys:visLog',
            path: '/sys/vis-log/index',
            component: () => import('#/views/sys/vis-log/index.vue'),
          },
          {
            meta: {
              icon: 'ant-design:warning-outlined',
              title: $t('page.sys.opLog'),
              order: 20,
              perms: ['admin', 'sys:opLog'], // 拥有权限码才能访问
              component: '/sys/op-log/index',
              btns: {
                'sys:opLog:page': $t('page.btn.sysOpLogPage'),
              },
            },
            name: 'sys:opLog',
            path: '/sys/op-log/index',
            component: () => import('#/views/sys/op-log/index.vue'),
          },
        ],
      },
    ],
  },
];

export default routes;
