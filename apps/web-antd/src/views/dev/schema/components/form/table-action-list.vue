<script setup lang="ts">
import { computed, h, watch } from 'vue';

import { $t } from '@vben/locales';
import { useVbenVxeGrid } from '@vben/plugins/vxe-table';

import { Button } from 'ant-design-vue';

import { TableAction } from '#/components/table-action';

defineOptions({
  inheritAttrs: false,
});
const props = defineProps({
  value: {
    type: Array,
    default: () => [],
  },
  view: {
    // 是否为查看模式
    type: Boolean,
    default: false,
  },
});
const emits = defineEmits(['update:value']);
// vue-tsc: gridApi 返回 unknown[],用 any[] 泛型避开类型不兼容(运行时检查正确)
const dataSource = computed<any[]>({
  get() {
    return props.value || [];
  },
  set(value) {
    emits('update:value', value || []);
  },
});
const handleRemove = (params: any) => {
  gridApi.grid.remove(params.row);
};
const [BasicTable, gridApi] = useVbenVxeGrid({
  gridOptions: {
    size: 'mini',
    border: true,
    toolbarConfig: {
      slots: {
        buttons: 'toolbar-buttons',
      },
    },
    rowConfig: {
      useKey: true,
      drag: props.view !== true,
    },
    columnConfig: {
      useKey: true,
    },
    columns: [
      {
        field: 'label',
        title: $t('dev.schema.buttonLabel'),
        align: 'left',
        dragSort: props.view !== true,
        editRender: {
          enabled: props.view !== true,
          name: 'Input',
          props: {
            size: 'middle',
          },
        },
      },
      {
        field: 'component',
        title: $t('dev.schema.componentName'),
        align: 'left',
        editRender: {
          enabled: props.view !== true,
          name: 'Input',
          props: {
            size: 'middle',
          },
        },
      },
      {
        field: 'auth',
        title: $t('dev.schema.authCode'),
        align: 'left',
        editRender: {
          enabled: props.view !== true,
          name: 'Input',
          props: {
            size: 'middle',
          },
        },
      },
      {
        field: 'position',
        title: $t('dev.schema.position'),
        align: 'left',
        editRender: {
          enabled: props.view !== true,
          name: 'Select',
          props: {
            size: 'middle',
            class: 'w-full',
            options: [
              {
                label: $t('dev.schema.positionLeftUp'),
                value: 'leftUp',
              },
              {
                label: $t('dev.schema.positionLeftUpMore'),
                value: 'leftUpMore',
              },
              {
                label: $t('dev.schema.positionAction'),
                value: 'action',
              },
              {
                label: $t('dev.schema.positionActionMore'),
                value: 'actionMore',
              },
            ],
          },
        },
      },
      {
        field: 'icon',
        title: $t('dev.schema.icon'),
        width: 80,
        align: 'center',
        editRender: {
          enabled: props.view !== true,
          name: 'IconPicker',
        },
      },
      {
        width: 100,
        title: $t('common.operation'),
        align: 'center',
        visible: props.view !== true,
        slots: {
          default: (params: any) => {
            return h(
              Button,
              {
                type: 'link',
                onClick: () => {
                  handleRemove(params);
                },
              },
              {
                default() {
                  return $t('common.delete');
                },
              },
            );
          },
        },
      },
    ],
    pagerConfig: {
      enabled: false,
    },
    editConfig: {
      trigger: 'click',
      mode: 'row',
    },
    data: dataSource.value,
  },
  gridEvents: {},
});

const handleAdd = async () => {
  const record = {
    label: $t('dev.schema.defaultButtonLabel', {
      n: dataSource.value.length + 1,
    }),
    component: '',
    auth: '',
    position: 'action',
    icon: 'ant-design:plus-outlined',
  };
  const { row: newRow } = await gridApi.grid.insertAt(record, -1);
  gridApi.grid.setEditRow(newRow);
};
const handleSave = () => {
  dataSource.value = gridApi.grid.getTableData().fullData;
};
watch(
  () => dataSource.value,
  () => {
    gridApi.setState({
      gridOptions: {
        data: dataSource.value,
      },
    });
  },
  {
    deep: true,
  },
);
</script>
<template>
  <BasicTable class="w-full">
    <template #toolbar-buttons>
      <TableAction
        :actions="[
          {
            label: $t('common.create'),
            size: 'small',
            icon: 'ant-design:plus-outlined',
            onClick: handleAdd,
            ifShow: view !== true,
          },
          {
            label: $t('dev.schema.save'),
            icon: 'ant-design:save-outlined',
            size: 'small',
            onClick: handleSave,
            ifShow: view !== true,
          },
        ]"
      />
    </template>
    <template #toolbar-tools></template>
  </BasicTable>
</template>
