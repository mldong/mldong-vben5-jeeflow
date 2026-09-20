<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  sysSmsTemplatePage,
  sysSmsTemplateRemove,
} from '#/api/sys/sms-template';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';
import { gridRefreshRemove } from '#/util/tool';

import DetailForm from './detail.vue';
import SmsTemplateForm from './form.vue';
import { gridSchemas, searchFormSchemas } from './schemas';
import SmsSendForm from './sms-send-form.vue';

const hasTopTableDropDownActions = ref(false);
const smsTemplateFormRef = ref();
const detailFormRef = ref();
const smsSendFormRef = ref();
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
        return await sysSmsTemplatePage({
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
const handleAdd = (record: any) => {
  smsTemplateFormRef.value.setData({
    record: {
      ...record,
    },
    isUpdate: false,
    gridApi,
  });
  smsTemplateFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  smsTemplateFormRef.value.setData({
    record,
    isUpdate: true,
    gridApi,
  });
  smsTemplateFormRef.value.open();
};
// 打开详情
const handleDetail = (record: any) => {
  detailFormRef.value.setData({
    record,
  });
  detailFormRef.value.open();
};
// 打开发送通知弹窗(单条)
const handleSendSingle = () => {
  smsSendFormRef.value.setData({ mode: 'single' });
  smsSendFormRef.value.open();
};
// 打开批量发送通知弹窗
const handleSendBatch = () => {
  smsSendFormRef.value.setData({ mode: 'batch' });
  smsSendFormRef.value.open();
};
// 删除
const handleDelete = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  sysSmsTemplateRemove({ ids }).then(() => {
    message.success($t('common.deleteSuccess'));
    gridRefreshRemove(gridApi, ids);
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
              label: $t('common.create'),
              type: 'primary',
              icon: 'ant-design:plus-outlined',
              auth: ['admin', 'sys:smsTemplate:save'],
              onClick: handleAdd.bind(null),
            },
            {
              label: $t('sys.smsTemplate.sendNotification'),
              type: 'default',
              icon: 'ant-design:send-outlined',
              auth: ['admin', 'sys:sms:sendNotification'],
              onClick: handleSendSingle.bind(null),
            },
            {
              label: $t('sys.smsTemplate.batchSend'),
              type: 'default',
              icon: 'ant-design:thunderbolt-outlined',
              auth: ['admin', 'sys:sms:batchSendNotification'],
              onClick: handleSendBatch.bind(null),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:smsTemplate:remove'],
              popConfirm: {
                title: $t('common.confirmDelete'),
                confirm: handleDelete.bind(null, false),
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
              auth: ['admin', 'sys:smsTemplate:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:smsTemplate:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              auth: ['admin', 'sys:smsTemplate:remove'],
              popConfirm: {
                title: $t('common.confirmDelete'),
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <SmsTemplateForm ref="smsTemplateFormRef" />
    <DetailForm ref="detailFormRef" />
    <SmsSendForm ref="smsSendFormRef" />
  </Page>
</template>
