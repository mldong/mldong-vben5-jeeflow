<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { sysRolePage, sysRoleRemove } from '#/api/sys/role';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';
import { gridRefreshRemove } from '#/util/tool';

import AuthData from './auth-data.vue';
import AuthMenu from './auth-menu.vue';
import DetailForm from './detail.vue';
import RoleForm from './form.vue';
import { gridSchemas, searchFormSchemas } from './schemas';
import UserRole from './user-role.vue';

const props = defineProps({
  appCode: {
    type: String,
    default: undefined,
  },
  appCount: {
    type: Number,
    default: 1,
  },
});
const hasTopTableDropDownActions = ref(false);
const roleFormRef = ref();
const detailFormRef = ref();
const authMenuRef = ref();
const authDataRef = ref();
const userRoleRef = ref();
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
        return await sysRolePage({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
          m_EQ_appCode: props.appCode,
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
  roleFormRef.value.setData({
    isUpdate: false,
    gridApi,
    record: {
      appCode: props.appCode,
    },
  });
  roleFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  roleFormRef.value.setData({
    record,
    isUpdate: true,
    gridApi,
  });
  roleFormRef.value.open();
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
  sysRoleRemove({ ids }).then(() => {
    message.success($t('common.deleteSuccess'));
    gridRefreshRemove(gridApi, ids);
  });
};
// 授权菜单
const handleAuthMenu = (record: any) => {
  authMenuRef.value.setData({
    record,
  });
  authMenuRef.value.open();
};
// 成员管理
const handleUserRole = (record: any) => {
  userRoleRef.value.setData({
    record,
  });
  userRoleRef.value.open();
};
// 授权数据
const handleAuthData = (record: any) => {
  authDataRef.value.setData({
    record,
    gridApi,
  });
  authDataRef.value.open();
};
</script>

<template>
  <Page
    :auto-content-height="appCount === 1"
    :style="
      appCount > 1 ? { height: 'calc(var(--vben-content-height) - 66px)' } : {}
    "
  >
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: $t('common.create'),
              type: 'primary',
              icon: 'ant-design:plus-outlined',
              auth: ['admin', 'sys:role:save'],
              onClick: handleAdd.bind(null),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:role:remove'],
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
              auth: ['admin', 'sys:role:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('sys.role.grantMenu'),
              type: 'link',
              disabled: ![1, '1'].includes(row.roleType),
              size: 'small',
              auth: ['admin', 'sys:rbac:saveRoleMenu'],
              onClick: handleAuthMenu.bind(null, row),
            },
            {
              label: $t('sys.role.members'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:rbac:userListByRoleId'],
              onClick: handleUserRole.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('sys.role.dataPermission'),
              icon: 'ant-design:database-outlined',
              type: 'link',
              size: 'small',
              disabled: ![2, '2'].includes(row.roleType),
              auth: ['admin', 'sys:role:grantDataScope'],
              onClick: handleAuthData.bind(null, row),
            },
            {
              label: $t('common.edit'),
              icon: 'ant-design:edit-outlined',
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:role:update'],
              onClick: handleEdit.bind(null, row),
            },
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              auth: ['admin', 'sys:role:remove'],
              popConfirm: {
                title: $t('common.confirmDelete'),
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <RoleForm ref="roleFormRef" />
    <DetailForm ref="detailFormRef" />
    <AuthMenu ref="authMenuRef" :app-code="appCode" />
    <UserRole ref="userRoleRef" />
    <AuthData ref="authDataRef" />
  </Page>
</template>
