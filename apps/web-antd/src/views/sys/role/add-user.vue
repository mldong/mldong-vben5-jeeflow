<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { saveUserRole, userListExcludeRoleId } from '#/api/sys/rbac';

import DeptTree from '../user/dept-tree.vue';

const deptIdList = ref([]);

const onCheck = () => {
  gridApi.reload();
};

const record = ref();
const hasTopTableDropDownActions = ref(false);
const parentGridApi = ref();
const formOptions: VbenFormProps = {
  collapsed: true,
  commonConfig: {
    labelWidth: 60,
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'm_LIKE_userName',
      label: $t('sys.user.userName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.userName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_realName',
      label: $t('sys.user.realName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.realName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_mobilePhone',
      label: $t('sys.user.mobilePhone'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.mobilePhone'),
        }),
        allowClear: true,
      },
    },
  ],
};
const gridOptions: VxeGridProps<any> = {
  columns: [
    { type: 'checkbox', width: 60 },
    { field: 'userName', title: $t('sys.user.userName') },
    { field: 'realName', title: $t('sys.user.realName') },
    { field: 'mobilePhone', title: $t('sys.user.mobilePhone') },
  ],
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
    slots: {},
    custom: {
      // 自定义列-图标
      icon: 'vxe-icon-menu',
    },
  },
  border: false,
  height: '500',
  keepSource: true,
  pagerConfig: {},
  proxyConfig: {
    ajax: {
      query: async ({ page }) => {
        return await gridApi.formApi.getValues().then(async (values) => {
          return await userListExcludeRoleId({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            m_t_IN_deptId: deptIdList.value,
            roleId: record.value.id,
            ...values,
          });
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

const [Modal, ModalApi] = useVbenModal({
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData()?.record || {} : {};
    parentGridApi.value = isOpen ? ModalApi.getData()?.gridApi : null;
  },
  onConfirm() {
    const checkedKeys = gridApi.grid
      .getCheckboxRecords()
      .map((item) => item.id);
    const userRole = checkedKeys.map((item) => {
      return {
        userId: item,
        roleId: record.value.id,
      };
    });
    saveUserRole(userRole).then(() => {
      message.success($t('sys.role.addSuccess'));
      gridApi.reload();
      parentGridApi.value.reload();
    });
  },
});
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal class="w-[80%]" :title="$t('sys.role.addUser')">
      <div class="flex gap-[10px]">
        <div class="w-[350px] overflow-x-auto">
          <div
            :style="{ minWidth: '200px' }"
            class="border-border bg-card mr-2 h-[500px] overflow-auto rounded-[var(--radius)] border p-2"
          >
            <DeptTree v-model:value="deptIdList" @check="onCheck" />
          </div>
        </div>
        <div class="flex-1">
          <Grid>
            <template #toolbar-tools></template>
          </Grid>
        </div>
      </div>
    </Modal>
  </div>
</template>
