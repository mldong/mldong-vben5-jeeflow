<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  sysTimerPage,
  sysTimerReset,
  sysTimerStart,
  sysTimerStop,
} from '#/api/sys/timer';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';

import DetailForm from './detail.vue';
import TimerForm from './form.vue';
import { gridSchemas, searchFormSchemas } from './schemas';

const hasTopTableDropDownActions = ref(false);
const timerFormRef = ref();
const detailFormRef = ref();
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
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }, formValues) => {
        return await sysTimerPage({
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

// 打开新增表单
const handleAdd = () => {
  timerFormRef.value.setData({
    isUpdate: false,
    gridApi,
  });
  timerFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  timerFormRef.value.setData({
    record,
    isUpdate: true,
    gridApi,
  });
  timerFormRef.value.open();
};
// 打开详情
const handleDetail = (record: any) => {
  detailFormRef.value.setData({
    record,
  });
  detailFormRef.value.open();
};
// 删除
const handleReset = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  sysTimerReset({ ids }).then(() => {
    message.success('重置成功');
    gridApi.reload();
  });
};
const handleStart = (row: any) => {
  sysTimerStart({ id: row.id }).then(() => {
    message.success('启动成功');
    gridApi.reload();
  });
};
const handleStop = (row: any) => {
  sysTimerStop({ id: row.id }).then(() => {
    message.success('停止成功');
    gridApi.reload();
  });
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
              auth: ['admin=========', 'sys:timer:save========'],
              onClick: handleAdd.bind(null),
            },
          ]"
          :drop-down-actions="[
            {
              label: '重置',
              icon: 'ant-design:rest-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:timer:reset'],
              popConfirm: {
                title: '确定重置定时任务吗？',
                confirm: handleReset.bind(null, false),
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
              auth: ['admin', 'sys:timer:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: '编辑',
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:timer:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: '启动',
              icon: 'ant-design:play-circle-outlined',
              auth: ['admin', 'sys:timer:start'],
              popConfirm: {
                title: '确定启动定时任务吗？',
                confirm: handleStart.bind(null, row),
              },
              ifShow: row.state === 2,
            },
            {
              label: '停止',
              icon: 'ant-design:stop-outlined',
              auth: ['admin', 'sys:timer:stop'],
              popConfirm: {
                title: '确定停止定时任务吗？',
                confirm: handleStop.bind(null, row),
              },
              ifShow: row.state === 1,
            },
            {
              label: '重置',
              icon: 'ant-design:rest-outlined',
              auth: ['admin', 'sys:timer:reset'],
              popConfirm: {
                title: '确定重置定时任务吗？',
                confirm: handleReset.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <TimerForm ref="timerFormRef" />
    <DetailForm ref="detailFormRef" />
  </Page>
</template>
