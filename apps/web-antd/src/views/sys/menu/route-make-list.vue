<script setup lang="ts">
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { computed, h, ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { preferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { cloneDeep } from '@vben/utils';

import { message, Tag } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { menuSyncRoute } from '#/api/sys/menu';
import Icon from '#/components/icon/icon.vue';
import { TableAction } from '#/components/table-action';
import { buildI18nMap } from '#/util/menu-i18n';
import { omit } from '#/util/tool';

import ViewRouteConfig from './view-route-config.vue';

const accessStore = useAccessStore();
const userStore = useUserStore();
// 同步路由是破坏性全量替换（is_sync=1 且不在载荷内的行会被软删），仅在「超级管理员 + 前端模式」下可用：
// 前端模式下本地路由模块是唯一真相源（title 为 i18n key，同步可生成正确双语）；
// 后端/混合模式下后端中文 title 会覆盖前端 key，且后端菜单树可能含前端没有的低代码/手工菜单，同步会误删。
const isSuperAdmin = computed(() => userStore.userInfo?.adminType === 1);
const isFrontendMode = computed(
  () => preferences.app.accessMode === 'frontend',
);
const syncDisabled = computed(
  () => !isSuperAdmin.value || !isFrontendMode.value,
);
const syncTooltip = computed(() => {
  if (!syncDisabled.value) return undefined;
  const reasons: string[] = [];
  if (!isSuperAdmin.value)
    reasons.push($t('sys.menu.syncDisableNotSuperAdmin'));
  if (!isFrontendMode.value)
    reasons.push($t('sys.menu.syncDisableNotFrontend'));
  const sep = preferences.app.locale === 'zh-CN' ? '；' : '; ';
  return reasons.join(sep);
});
// 同步时收集的 i18n 漏译记录（key 在中文包可解析、目标语言查不到）
const i18nMissing: { key: string; lang: string }[] = [];
const collectMissing = (result: ReturnType<typeof buildI18nMap>) => {
  for (const item of result.missing) {
    if (!i18nMissing.some((m) => m.key === item.key && m.lang === item.lang)) {
      i18nMissing.push(item);
    }
  }
};
const transformBtns = (btns: any) => {
  if (!btns || Object.keys(btns).length === 0) return undefined;
  return Object.keys(btns).map((key) => {
    const name = btns[key];
    const built = buildI18nMap(name);
    collectMissing(built);
    return {
      code: key,
      name,
      type: key.startsWith('btn:') ? 3 : 4,
      isSync: 1,
      ext: { i18n: built.map },
    };
  });
};
const transformRoute = (asyncRoutes: any) => {
  const res: any = [];
  if (!asyncRoutes) return undefined;
  // 排序
  asyncRoutes.sort((a: any, b: any) => {
    return (a.meta.order || 0) - (b.meta.order || 0);
  });
  asyncRoutes.forEach((element: any) => {
    let children = transformRoute(element.children);
    if (!children) {
      children = transformBtns(element.meta.btns);
    }
    let icon = element.meta?.icon || '';
    if (element.meta?.icon?.name) {
      icon = element.meta?.icon?.name?.replace('Icon-', '');
    }
    const componentName = element?.meta?.component;
    const builtTitle = buildI18nMap(element.meta.title);
    collectMissing(builtTitle);
    res.push({
      code: element.name,
      name: element.meta.title,
      sort: element.meta.order || 999,
      path: element.path,
      component: componentName,
      type:
        ['BasicLayout'].includes(componentName) ||
        ['Dashboard', 'VbenProject'].includes(element.name)
          ? 1
          : 2,
      ignoreSync: element.meta.ignoreSync,
      icon,
      isShow: element?.meta?.hideInMenu === true ? 0 : 1,
      isLink: element?.meta?.link ? 1 : 0,
      isCache: element?.meta?.keepAlive === false ? 0 : 1,
      isSync: element?.meta?.ignoreSync === true ? 0 : 1,
      perms: element.meta?.perms,
      openType: 1,
      ext: {
        ...omit(element.meta, ['title']),
        redirect: element.redirect,
        i18n: builtTitle.map,
      },
      children,
    });
  });
  return res;
};
const treeData = transformRoute(cloneDeep(accessStore.accessRoutes));
const gridEvents: VxeGridListeners = {};
const gridOptions: VxeGridProps = {
  height: 'auto',
  toolbarConfig: {
    slots: {
      buttons: 'toolbar-buttons',
    },
  },
  columns: [
    {
      field: 'name',
      title: $t('sys.menu.routeTitle'),
      minWidth: 80,
      treeNode: true,
      align: 'left',
      slots: {
        default: ({ row }) => {
          const nodes = [];
          if (row.icon) {
            nodes.push(
              h(Icon, {
                icon: row.icon,
              }),
            );
          }
          nodes.push(
            h(
              'span',
              {
                style: {
                  paddingLeft: row.icon ? '8px' : '',
                },
              },
              $t(row.name),
            ),
          );
          return nodes;
        },
      },
    },
    {
      field: 'type',
      title: $t('sys.menu.menuType'),
      width: 80,
      slots: {
        default: 'type',
      },
    },
    { field: 'code', title: $t('sys.menu.routeCode'), minWidth: 80 },
    { field: 'path', title: $t('sys.menu.routePath'), minWidth: 80 },

    {
      title: $t('sys.menu.synced'),
      width: 80,
      field: 'ignoreSync',
      slots: { default: 'ignoreSync' },
    },
    {
      title: $t('sys.menu.permsDefinition'),
      field: 'perms',
      minWidth: 80,
      slots: { default: 'perms' },
    },
  ],

  data: treeData,
  treeConfig: {
    rowField: 'name',
    childrenField: 'children',
  },
  pagerConfig: {
    enabled: false,
  },
  proxyConfig: {
    enabled: false,
  },
};
const [Grid] = useVbenVxeGrid({ gridEvents, gridOptions });
const loading = ref<boolean>(false);
const handleUpdateRoute = () => {
  loading.value = true;
  menuSyncRoute(treeData)
    .then(() => {
      message.success($t('sys.menu.syncRouteSuccess'));
      if (i18nMissing.length > 0) {
        message.warning(
          $t('sys.menu.syncI18nMissing', { n: i18nMissing.length }),
        );
      }
    })
    .finally(() => {
      loading.value = false;
    });
};
const ViewRouteConfigRef = ref();
// 查看路由配置
const handleOpenViewRouteConfig = () => {
  ViewRouteConfigRef.value.setData({
    record: accessStore.accessRoutes,
  });
  ViewRouteConfigRef.value.open();
};
</script>
<template>
  <Page auto-content-height>
    <Grid>
      <template #type="{ row }">
        <Tag v-if="row.type === 1" color="orange">
          {{ $t('sys.menu.typeDirectory') }}
        </Tag>
        <Tag v-else-if="row.type === 2" color="orange">
          {{ $t('sys.menu.typeMenu') }}
        </Tag>
        <Tag v-else-if="row.type === 3" color="orange">
          {{ $t('sys.menu.typeButton') }}
        </Tag>
        <Tag v-else-if="row.type === 4" color="orange">
          {{ $t('sys.menu.typeApi') }}
        </Tag>
        <Tag v-else color="blue">{{ $t('sys.menu.typeOther') }}</Tag>
      </template>
      <template #perms="{ row }">
        <Tag v-for="item in row.perms || []" :key="item">{{ item }}</Tag>
      </template>
      <template #ignoreSync="{ row }">
        <span>{{ row.ignoreSync ? $t('common.no') : $t('common.yes') }}</span>
      </template>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: $t('sys.menu.syncRouteList'),
              type: 'primary',
              icon: 'ant-design:sync-outlined',
              auth: ['admin'],
              loading: loading as any,
              disabled: syncDisabled,
              tooltip: syncTooltip,
              onClick: handleUpdateRoute.bind(null),
            },
            {
              label: $t('sys.menu.viewRouteConfig'),
              type: 'primary',
              icon: 'ant-design:eye-outlined',
              auth: ['admin', 'btn:route:config'],
              onClick: handleOpenViewRouteConfig.bind(null),
            },
          ]"
        />
      </template>
      <template #toolbar-tools></template>
    </Grid>
    <ViewRouteConfig ref="ViewRouteConfigRef" />
  </Page>
</template>
<style lang="less" scoped></style>
