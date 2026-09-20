<script lang="ts" setup>
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { sysMenuList, sysMenuRemove } from '#/api/sys/menu';
import { TableAction } from '#/components/table-action';
import { getChildIds } from '#/util/tool';

import DetailForm from './detail.vue';
import MenuForm from './form.vue';
import { gridSchemas } from './schemas';

const props = defineProps({
  appCode: {
    type: String,
    default: undefined,
  },
  appCount: {
    type: Number,
    default: 1,
  },
});
const hasTopTableDropDownActions = ref(false);
const menuFormRef = ref();
const detailFormRef = ref();
const isExpand = ref(false);
const gridOptions: VxeGridProps<any> = {
  ...gridSchemas,
  toolbarConfig: {
    ...gridSchemas.toolbarConfig,
    slots: {
      buttons: 'toolbar-buttons',
    },
    custom: {
      // 自定义列-图标
      icon: 'vxe-icon-menu',
    },
    refresh: {
      queryMethod: () => {
        reload();
      },
    },
  },
  border: false,
  height: 'auto',
  keepSource: true,
  pagerConfig: {
    enabled: false,
  },
  treeConfig: {
    transform: true,
    rowField: 'id',
    parentField: 'parentId',
  },
  proxyConfig: {
    ajax: {
      query: async () => {
        return await sysMenuList({
          m_EQ_appCode: props.appCode,
        });
      },
    },
    response: {
      list: '',
    },
  },
};
const gridEvents: VxeGridListeners<any> = {
  checkboxChange() {
    const records = gridApi.grid.getCheckboxRecords();
    hasTopTableDropDownActions.value = records.length > 0;
  },
  checkboxAll() {
    const records = gridApi.grid.getCheckboxRecords();
    hasTopTableDropDownActions.value = records.length > 0;
  },
};
const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions,
  gridEvents,
});
/**
 * 自定义刷新方法
 */
const reload = () => {
  gridApi.reload().then(() => {
    if (isExpand.value) {
      isExpand.value = false;

      handleExpandAndCollapse();
    }
  });
};
// 打开新增表单
const handleAdd = (record: any) => {
  menuFormRef.value.setData({
    record,
    isUpdate: false,
    gridApi: {
      ...gridApi,
      reload,
    },
  });
  menuFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  menuFormRef.value.setData({
    record,
    isUpdate: true,
    gridApi: {
      ...gridApi,
      reload,
    },
  });
  menuFormRef.value.open();
};
// 打开详情
const handleDetail = (record: any) => {
  detailFormRef.value.setData({
    record,
  });
  detailFormRef.value.open();
};
// 删除
const handleDelete = (row: any) => {
  const ids = [];
  if (row) {
    ids.push(...getChildIds(row));
  }
  sysMenuRemove({ ids }).then(() => {
    message.success($t('common.deleteSuccess'));
    reload();
  });
};
/**
 * 展开/折叠
 */
const handleExpandAndCollapse = () => {
  if (isExpand.value) {
    gridApi.grid.setAllTreeExpand(false);
    isExpand.value = false;
  } else {
    gridApi.grid.setAllTreeExpand(true);
    isExpand.value = true;
  }
};
</script>

<template>
  <Page
    :auto-content-height="appCount === 1"
    :style="
      appCount > 1 ? { height: 'calc(var(--vben-content-height) - 66px)' } : {}
    "
  >
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: $t('common.create'),
              type: 'primary',
              icon: 'ant-design:plus-outlined',
              auth: ['admin', 'sys:menu:save'],
              onClick: handleAdd.bind(null, {
                appCode: props.appCode,
              }),
            },
            {
              label: isExpand ? $t('sys.menu.collapse') : $t('sys.menu.expand'),
              type: 'primary',
              icon: isExpand
                ? 'ant-design:menu-fold-outlined'
                : 'ant-design:menu-unfold-outlined',
              onClick: handleExpandAndCollapse.bind(null),
            },
          ]"
        />
      </template>
      <template #toolbar-tools></template>
      <template #ACTION="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('common.detail'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:menu:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:menu:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('sys.menu.addChild'),
              type: 'link',
              icon: 'ant-design:plus-outlined',
              size: 'small',
              auth: ['admin', 'sys:menu:save'],
              onClick: handleAdd.bind(null, {
                parentId: row.id,
                appCode: props.appCode,
              }),
            },
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              auth: ['admin', 'sys:menu:remove'],
              popConfirm: {
                title: $t('common.confirmDelete'),
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <MenuForm ref="menuFormRef" />
    <DetailForm ref="detailFormRef" />
  </Page>
</template>
