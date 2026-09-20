<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { devSchemaPage, devSchemaRemove } from '#/api/dev/schema';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';
import { gridRefreshRemove } from '#/util/tool';

import DetailForm from './detail.vue';
import SchemaForm from './form.vue';
import ImportTable from './import-table.vue';
import Preview from './preview.vue';
import SchemaFieldWrap from './schema-field-wrap.vue';
import { gridSchemas, searchFormSchemas } from './schemas';

const hasTopTableDropDownActions = ref(false);
const schemaFormRef = ref();
const detailFormRef = ref();
const importTableRef = ref();
const schemaFieldWrapRef = ref();
const PreviewRef = ref();
const router = useRouter();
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
        return await devSchemaPage({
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
  schemaFormRef.value.setData({
    isUpdate: false,
    gridApi,
    record: {
      ext: {
        async: true,
        hideMenu: false,
        ignoreSync: true,
        isCreateRoute: true,
        defaultAuthTypeList: [
          'list',
          'save',
          'remove',
          'update',
          'detail',
          'export',
          'advSearch',
          'importTo',
          'downloadImportTemplate',
        ],
      },
    },
  });
  schemaFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  schemaFormRef.value.setData({
    record,
    isUpdate: true,
    gridApi,
  });
  schemaFormRef.value.open();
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
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  devSchemaRemove({ ids }).then(() => {
    message.success($t('common.deleteSuccess'));
    gridRefreshRemove(gridApi, ids);
  });
};
const handleImport = () => {
  importTableRef.value.setData({
    gridApi,
  });
  importTableRef.value.open();
};
const handleSchemaField = (record: any) => {
  schemaFieldWrapRef.value.setData({
    record,
  });
  schemaFieldWrapRef.value.open();
};
const handlePreview = (record: any) => {
  PreviewRef.value.setData({
    record,
  });
  PreviewRef.value.open();
};
const handleDesigner = (record: any) => {
  router.push({
    path: '/dev/schema/designer',
    query: { id: record.id },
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
              auth: ['admin', 'dev:schema:save'],
              onClick: handleAdd.bind(null),
            },
            {
              label: $t('dev.schema.import'),
              type: 'primary',
              icon: 'ant-design:import-outlined',
              auth: ['admin', 'dev:schema:importTable'],
              onClick: handleImport.bind(null),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'dev:schema:remove'],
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
              auth: ['admin', 'dev:schema:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('dev.schema.modelFields'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'dev:schemaField:page'],
              onClick: handleSchemaField.bind(null, row),
            },
            {
              label: $t('dev.schema.formDesign'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'dev:schema:updateDesigner'],
              onClick: handleDesigner.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('dev.schema.preview'),
              type: 'link',
              icon: 'ant-design:eye-outlined',
              size: 'small',
              auth: ['admin', 'dev:schema:detail'],
              onClick: handlePreview.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              icon: 'ant-design:edit-outlined',
              size: 'small',
              auth: ['admin', 'dev:schema:update'],
              onClick: handleEdit.bind(null, row),
            },
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              auth: ['admin', 'dev:schema:remove'],
              popConfirm: {
                title: $t('common.confirmDelete'),
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <SchemaForm ref="schemaFormRef" />
    <DetailForm ref="detailFormRef" />
    <ImportTable ref="importTableRef" />
    <SchemaFieldWrap ref="schemaFieldWrapRef" />
    <Preview ref="PreviewRef" />
  </Page>
</template>
