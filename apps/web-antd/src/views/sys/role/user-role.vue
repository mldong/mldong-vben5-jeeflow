<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { removeUserRole, userListByRoleId } from '#/api/sys/rbac';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';

import AddUser from './add-user.vue';

const record = ref();
const hasTopTableDropDownActions = ref(false);
const addUserRef = ref();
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
    {
      width: 160,
      title: $t('common.operation'),
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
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
        return await userListByRoleId({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
          roleId: record.value.id,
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

const [Drawer, DrawerApi] = useVbenDrawer({
  footer: false,
  destroyOnClose: true,
  onOpenChange(isOpen) {
    record.value = isOpen ? DrawerApi.getData()?.record : {};
  },
});
// 添加成员
const handleAdd = () => {
  addUserRef.value.setData({
    record: record.value,
    gridApi,
  });
  addUserRef.value.open();
};
// 删除用户角色关系
const handleRemoveUserRole = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  const userRoles = ids.map((id) => {
    return {
      userId: id,
      roleId: record.value.id,
    };
  });
  removeUserRole(userRoles).then(() => {
    message.success($t('common.deleteSuccess'));
    gridApi.reload();
  });
};
defineExpose(DrawerApi);
</script>
<template>
  <div>
    <Drawer
      class="w-[60%]"
      :title="$t('sys.role.membersTitle', { name: record?.name })"
    >
      <Grid>
        <template #toolbar-buttons>
          <TableAction
            :actions="[
              {
                label: $t('sys.role.addUser'),
                type: 'primary',
                icon: 'ant-design:plus-outlined',
                auth: ['admin', 'sys:rbac:saveUserRole'],
                onClick: handleAdd.bind(null),
              },
            ]"
            :drop-down-actions="[
              {
                label: $t('sys.role.removeUser'),
                icon: 'ant-design:delete-outlined',
                ifShow: hasTopTableDropDownActions,
                auth: ['admin', 'sys:rbac:removeUserRole'],
                popConfirm: {
                  title: $t('sys.role.removeUserConfirm'),
                  confirm: handleRemoveUserRole.bind(null, false),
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
        <template #ACTION="{ row }">
          <TableAction
            :actions="[
              {
                label: $t('sys.role.removeUser'),
                type: 'link',
                icon: 'ant-design:delete-outlined',
                size: 'small',
                auth: ['admin', 'sys:rbac:removeUserRole'],
                popConfirm: {
                  title: $t('sys.role.removeUserConfirm'),
                  confirm: handleRemoveUserRole.bind(null, row),
                },
              },
            ]"
          />
        </template>
        <template #toolbar-tools></template>
      </Grid>
    </Drawer>
    <AddUser ref="addUserRef" />
  </div>
</template>
