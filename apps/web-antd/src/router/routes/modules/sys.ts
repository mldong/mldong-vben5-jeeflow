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
            'sys:user:page': '分页查询用户',
            'sys:user:detail': '查看用户详情',
            'sys:user:save': '添加用户',
            'sys:user:update': '修改用户',
            'sys:user:remove': '删除用户',
            'sys:playUser': '扮演用户',
            'sys:user:resetPassword': '重置密码',
            'sys:user:grantRole': '授权角色',
            'sys:user:locked': '锁定用户',
            'sys:user:unLocked': '取消锁定',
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
            'btn:onlineUser:detail': '在线用户详情',
            'sys:user:logoutByLoginId': '强制注销用户',
            'sys:user:kickoutByLoginId': '将用户踢下线',
            'sys:user:logoutByTokenValue': '强制注销Token凭证',
            'sys:user:kickoutByTokenValue': '将Token凭证踢下线',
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
            'sys:role:page': '分页查询角色',
            'sys:role:detail': '查看角色详情',
            'sys:role:save': '添加角色',
            'sys:role:update': '修改角色',
            'sys:role:remove': '删除角色',
            'sys:rbac:saveRoleMenu': '设置权限（保存角色菜单关系）',
            'sys:rbac:userListByRoleId': '成员管理（通过角色ID获取用户列表）',
            'sys:rbac:saveUserRole': '成员管理（添加用户角色关系）',
            'sys:rbac:userListExcludeRoleId':
              '成员管理（获取用户列表-排除指定角色）',
            'sys:rbac:removeUserRole': '成员管理（删除用户角色关系）',
            'sys:role:grantDataScope': '给角色授权数据权限',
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
            'sys:menu:list': '菜单列表',
            'sys:menu:tree': '菜单树',
            'sys:menu:detail': '查看菜单详情',
            'sys:menu:save': '添加菜单',
            'sys:menu:update': '修改菜单',
            'sys:menu:remove': '删除菜单',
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
            'sys:menu:syncRoute': '同步前端路由',
            'btn:route:config': '查看路由配置',
            'btn:copy:idAndPidData': '复制id/pid数据',
            'btn:copy:antTreData': '复制AntTreeData',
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
            'sys:dept:list': '部门列表',
            'sys:dept:tree': '部门树',
            'sys:dept:detail': '查看部门详情',
            'sys:dept:save': '添加部门',
            'sys:dept:update': '修改部门',
            'sys:dept:remove': '删除部门',
            'sys:dept:autoSort': '自动排序',
            'sys:dept:updateSort': '更新排序',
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
            'sys:post:page': '分页查询岗位',
            'sys:post:detail': '查看岗位详情',
            'sys:post:save': '添加岗位',
            'sys:post:update': '修改岗位',
            'sys:post:remove': '删除岗位',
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
            'sys:dict:page': '分页查询字典',
            'sys:dict:detail': '查看参数字典',
            'sys:dict:save': '添加字典',
            'sys:dict:update': '修改字典',
            'sys:dict:remove': '删除字典',
            'sys:dictItem:page': '分页查询字典项',
            'sys:dictItem:detail': '查看参数字典项',
            'sys:dictItem:save': '添加字典项',
            'sys:dictItem:update': '修改字典项',
            'sys:dictItem:remove': '删除字典项',
            'sys:dict:enumDictList': '枚举字典列表',
            'sys:dict:customDictList': '自定义字典列表',
            'sys:dict:clearCache': '清空字典缓存',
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
            'sys:config:page': '分页查询参数配置',
            'sys:config:detail': '查看参数配置详情',
            'sys:config:save': '添加参数配置',
            'sys:config:update': '修改参数配置',
            'sys:config:remove': '删除参数配置',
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
            'sys:timer:page': '分页查询定时任务',
            'sys:timer:detail': '查看定时任务详情',
            'sys:timer:update': '修改定时任务',
            'sys:timer:stop': '停止定时任务',
            'sys:timer:start': '启动定时任务',
            'sys:timer:reset': '重置定时任务',
            'sys:timer:executeImmediate': '立即执行',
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
            'sys:taskExecutionQueue:page': '分页查询待执行任务队列',
            'sys:taskExecutionQueue:detail': '查看待执行任务队列详情',
            'sys:taskExecutionQueue:cancelTask': '取消任务',
            'sys:taskExecutionQueue:remove': '删除待执行任务队列',
            'sys:taskExecutionHistory:page': '分页查询已完成任务的历史归档',
            'sys:taskExecutionHistory:detail': '查看已完成任务的历史归档详情',
            'sys:taskExecutionHistory:remove': '删除已完成任务的历史归档',
            'sys:taskExecutionHistory:restore': '恢复到任务队列',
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
            'sys:smsTemplate:page': '分页查询短信模板',
            'sys:smsTemplate:detail': '查看短信模板详情',
            'sys:smsTemplate:save': '添加短信模板',
            'sys:smsTemplate:update': '修改短信模板',
            'sys:smsTemplate:remove': '删除短信模板',
            'sys:sms:sendNotification': '发送通知短信',
            'sys:sms:batchSendNotification': '批量发送通知短信',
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
            'sys:smsLog:page': '分页查询短信发送日志',
            'sys:smsLog:detail': '查看短信发送日志详情',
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
                'sys:visLog:page': '分页查询访问日志',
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
                'sys:opLog:page': '分页查询访问日志',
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
