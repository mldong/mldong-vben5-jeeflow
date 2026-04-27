<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page, prompt } from '@vben/common-ui';

import { Button, message, Textarea } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  cancelTask,
  restoreTaskFromHistory,
  sysTaskExecutionHistoryPage,
  sysTaskExecutionHistoryRemove,
  sysTaskExecutionQueuePage,
  sysTaskExecutionQueueRemove,
} from '#/api/sys/task-execution-queue';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';
import { gridRefreshRemove } from '#/util/tool';

import DetailForm from './detail.vue';
import {
  gridSchemas,
  historyGridSchemas,
  historySearchFormSchemas,
  searchFormSchemas,
} from './schemas';

const props = defineProps({
  type: {
    type: String,
    default: 'Queue',
  },
});
const emits = defineEmits(['refresh']);
const hasTopTableDropDownActions = ref(false);
const detailFormRef = ref();

const formOptions: VbenFormProps = {
  ...(props.type === 'Queue' ? searchFormSchemas : historySearchFormSchemas),
  collapsed: true,
};

const gridOptions: VxeGridProps<any> = {
  ...(props.type === 'Queue' ? gridSchemas : historyGridSchemas),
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
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        const apiFun =
          props.type === 'Queue'
            ? sysTaskExecutionQueuePage
            : sysTaskExecutionHistoryPage;
        return await apiFun({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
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
  formOptions,
  gridOptions,
  gridEvents,
});
// 打开详情
const handleDetail = (record: any) => {
  detailFormRef.value.setData({
    record,
  });
  detailFormRef.value.open();
};
// 删除
const handleDelete = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  const apiFun =
    props.type === 'Queue'
      ? sysTaskExecutionQueueRemove
      : sysTaskExecutionHistoryRemove;
  apiFun({ ids }).then(() => {
    message.success('删除成功');
    gridRefreshRemove(gridApi, ids);
  });
};
// 取消任务
const handleCancel = (row: any) => {
  prompt({
    async beforeClose(scope) {
      return new Promise((resolve, reject) => {
        if (scope.isConfirm) {
          if (scope.value) {
            cancelTask({ id: row.id, cancelReason: scope.value })
              .then(() => {
                message.success('取消任务成功');
                gridRefreshRemove(gridApi, [row.id]);
                emits('refresh', 'History');
                resolve(true);
              })
              .catch((error) => {
                reject(new Error(`取消任务失败${error}`));
              });
          } else {
            message.error('请输入取消原因');
            return reject(new Error('请输入取消原因'));
          }
        } else {
          reject(new Error('已取消'));
        }
      });
    },
    component: Textarea,
    componentProps: {
      class: 'flex flex-col',
    },
    content: '请输入取消原因',
    icon: 'question',
    modelPropName: 'value',
  });
};

// 恢复到任务队列
const handleRestory = (row: any) => {
  restoreTaskFromHistory({ id: row.id }).then(() => {
    message.success('恢复到任务队列成功');
    emits('refresh', 'Queue');
  });
};
defineExpose({
  getGridApi() {
    return gridApi;
  },
});
</script>

<template>
  <Page style="height: calc(var(--vben-content-height) - 66px)">
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: '删除',
              type: 'primary',
              danger: true,
              icon: 'ant-design:delete-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', `sys:taskExecution${type}:remove`],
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
              <Icon icon="ant-design:down-outlined" />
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
              auth: ['admin', `sys:taskExecution${type}:detail`],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: '取消',
              auth: ['admin', `sys:taskExecution${type}:cancelTask`],
              ifShow: props.type === 'Queue',
              size: 'small',
              onClick: handleCancel.bind(null, row),
            },
            {
              label: '恢复',
              auth: ['admin', `sys:taskExecution${type}:restore`],
              ifShow: props.type === 'History',
              size: 'small',
              popConfirm: {
                title: '确定恢复到任务队列吗？',
                confirm: handleRestory.bind(null, row),
              },
            },
            {
              label: '删除',
              auth: ['admin', `sys:taskExecution${type}:remove`],
              ifShow: props.type === 'Queue',
              size: 'small',
              popConfirm: {
                title: '确定删除吗？',
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <DetailForm ref="detailFormRef" :type="type" />
  </Page>
</template>
