<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { sysSmsLogPage } from '#/api/sys/sms-log';
import { TableAction } from '#/components/table-action';
import TaskDetailForm from '#/views/sys/task-execution-queue/detail.vue';

import DetailForm from './detail.vue';
import { gridSchemas, searchFormSchemas } from './schemas';

const detailFormRef = ref();
const taskQueueDetailRef = ref();
const taskHistoryDetailRef = ref();
const formOptions: VbenFormProps = {
  ...searchFormSchemas,
  collapsed: true,
};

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
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        // m_BT_createTime 是 date-only 字符串,补 00:00:00 / 23:59:59 才能覆盖整天
        const v = formValues.m_BT_createTime;
        if (Array.isArray(v) && v.length === 2) {
          if (v[0] && /^\d{4}-\d{2}-\d{2}$/.test(v[0])) {
            v[0] = `${v[0]} 00:00:00`;
          }
          if (v[1] && /^\d{4}-\d{2}-\d{2}$/.test(v[1])) {
            v[1] = `${v[1]} 23:59:59`;
          }
        }
        return await sysSmsLogPage({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
};
const [Grid] = useVbenVxeGrid({
  formOptions,
  gridOptions,
});
// 打开短信发送日志详情
const handleDetail = (record: any) => {
  detailFormRef.value.setData({
    record,
  });
  detailFormRef.value.open();
};
// 打开任务执行记录详情(队列) - 任务未归档时使用
const handleTaskQueueDetail = (row: any) => {
  taskQueueDetailRef.value?.setData({ record: { id: row.taskId } });
  taskQueueDetailRef.value?.open();
};
// 打开历史记录详情 - 任务归档后使用
const handleTaskHistoryDetail = (row: any) => {
  taskHistoryDetailRef.value?.setData({ record: { id: row.taskId } });
  taskHistoryDetailRef.value?.open();
};
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons></template>
      <template #toolbar-tools></template>
      <template #ACTION="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('common.detail'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:smsLog:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('sys.smsLog.viewTaskRecord'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:taskExecutionQueue:detail'],
              // PENDING(0): 任务还在队列中
              ifShow: row.status === 0,
              onClick: handleTaskQueueDetail.bind(null, row),
            },
            {
              label: $t('sys.smsLog.historyDetail'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:taskExecutionHistory:detail'],
              // SUCCESS(1)/FAILED(2): 任务已归档到历史
              ifShow: row.status === 1 || row.status === 2,
              onClick: handleTaskHistoryDetail.bind(null, row),
            },
          ]"
        />
      </template>
    </Grid>
    <DetailForm ref="detailFormRef" />
    <TaskDetailForm ref="taskQueueDetailRef" type="Queue" />
    <TaskDetailForm ref="taskHistoryDetailRef" type="History" />
  </Page>
</template>
