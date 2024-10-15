<script lang="ts" setup>
import type { VxeGridListeners, VxeGridProps } from '#/adapter';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { DownOutlined } from '@ant-design/icons-vue';
import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter';
import { sysDeptList, sysDeptRemove } from '#/api/sys/dept';
import { TableAction } from '#/components/TableAction';
import { getChildIds } from '#/util/tool';

import DetailForm from './detail.vue';
import DeptForm from './form.vue';
import { gridSchemas } from './schemas';

const hasTopTableDropDownActions = ref(false);
const deptFormRef = ref();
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
        return await sysDeptList({});
      },
    },
    response: {
      list: '',
    },
  },
};
const gridEvents: VxeGridListeners<any> = {
  checkboxChange(e: any) {
    hasTopTableDropDownActions.value = e.records.length > 0;
  },
};
const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions,
  gridEvents,
});

// 打开新增表单
const handleAdd = (record: any) => {
  deptFormRef.value.setData({
    record,
    isUpdate: false,
    gridApi,
  });
  deptFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  deptFormRef.value.setData({
    record,
    isUpdate: true,
    gridApi,
  });
  deptFormRef.value.open();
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
  sysDeptRemove({ ids }).then(() => {
    message.success('删除成功');
    gridApi.reload();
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
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: '新增',
              type: 'primary',
              icon: 'ant-design:plus-outlined',
              auth: ['admin', 'sys:dept:save'],
              onClick: handleAdd.bind(null, {}),
            },
            {
              label: isExpand ? '折叠' : '展开',
              type: 'primary',
              icon: isExpand
                ? 'ant-design:menu-fold-outlined'
                : 'ant-design:menu-unfold-outlined',
              onClick: handleExpandAndCollapse.bind(null),
            },
          ]"
          :drop-down-actions="[
            {
              label: '删除',
              icon: 'ant-design:delete-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:dept:remove'],
              popConfirm: {
                title: '确定删除吗？',
                confirm: handleDelete.bind(null, false),
              },
            },
          ]"
        >
          <template #more>
            <Button style="margin-left: 8px">
              批量操作
              <DownOutlined />
            </Button>
          </template>
        </TableAction>
      </template>
      <template #toolbar-tools></template>
      <template #ACTION="{ row }">
        <TableAction
          :actions="[
            {
              label: '详情',
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:dept:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: '编辑',
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:dept:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: '添加下级',
              type: 'link',
              icon: 'ant-design:plus-outlined',
              size: 'small',
              auth: ['admin', 'sys:dept:save'],
              onClick: handleAdd.bind(null, {
                parentId: row.id,
              }),
            },
            {
              label: '删除',
              icon: 'ant-design:delete-outlined',
              auth: ['admin', 'sys:dept:remove'],
              popConfirm: {
                title: '确定删除吗？',
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <DeptForm ref="deptFormRef" />
    <DetailForm ref="detailFormRef" />
  </Page>
</template>
