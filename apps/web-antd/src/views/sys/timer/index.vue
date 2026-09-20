<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  sysTimerExecute,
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
    message.success($t('sys.timer.resetSuccess'));
    gridApi.reload();
  });
};
const handleStart = (row: any) => {
  sysTimerStart({ id: row.id }).then(() => {
    message.success($t('sys.timer.startSuccess'));
    gridApi.reload();
  });
};
const handleStop = (row: any) => {
  sysTimerStop({ id: row.id }).then(() => {
    message.success($t('sys.timer.stopSuccess'));
    gridApi.reload();
  });
};
const handleExecute = (row: any) => {
  sysTimerExecute({ id: row.id }).then(() => {
    message.success($t('sys.timer.executeSuccess'));
    // gridApi.reload();
  });
};
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[]"
          :drop-down-actions="[
            {
              label: $t('sys.timer.reset'),
              icon: 'ant-design:rest-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:timer:reset'],
              popConfirm: {
                title: $t('sys.timer.resetConfirm'),
                confirm: handleReset.bind(null, false),
              },
            },
          ]"
        >
          <template #more>
            <Button style="margin-left: 8px">
              {{ $t('common.batchOperation') }}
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
              label: $t('common.detail'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:timer:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:timer:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('sys.timer.execute'),
              icon: 'ant-design:function-outlined',
              auth: ['admin', 'sys:timer:executeImmediate'],
              popConfirm: {
                title: $t('sys.timer.executeConfirm'),
                confirm: handleExecute.bind(null, row),
              },
            },
            {
              label: $t('sys.timer.start'),
              icon: 'ant-design:play-circle-outlined',
              auth: ['admin', 'sys:timer:start'],
              popConfirm: {
                title: $t('sys.timer.startConfirm'),
                confirm: handleStart.bind(null, row),
              },
              ifShow: row.state === 2,
            },
            {
              label: $t('sys.timer.stop'),
              icon: 'ant-design:stop-outlined',
              auth: ['admin', 'sys:timer:stop'],
              popConfirm: {
                title: $t('sys.timer.stopConfirm'),
                confirm: handleStop.bind(null, row),
              },
              ifShow: row.state === 1,
            },
            {
              label: $t('sys.timer.reset'),
              icon: 'ant-design:rest-outlined',
              auth: ['admin', 'sys:timer:reset'],
              popConfirm: {
                title: $t('sys.timer.resetConfirm'),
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
