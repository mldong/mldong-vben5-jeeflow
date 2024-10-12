<script lang="ts" setup>
import type { VbenFormProps, VxeGridListeners, VxeGridProps } from '#/adapter';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { useTabs } from '@vben/hooks';
import { useAccessStore } from '@vben/stores';

import { DownOutlined } from '@ant-design/icons-vue';
import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter';
import {
  playUser,
  resetPassword,
  sysUserPage,
  sysUserRemove,
} from '#/api/sys/user';
import { TableAction } from '#/components/TableAction';

import DetailForm from './detail.vue';
import UserForm from './form.vue';
import GrantRole from './grantRole.vue';
import { gridSchemas, searchFormSchemas } from './schemas';

const accessStore = useAccessStore();
const hasTopTableDropDownActions = ref(false);
const userFormRef = ref();
const detailFormRef = ref();
const grantRoleRef = ref();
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
        return await sysUserPage({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
};
const gridEvents: VxeGridListeners<any> = {
  checkboxChange(e: any) {
    hasTopTableDropDownActions.value = e.records.length > 0;
  },
};
const [Grid, gridApi] = useVbenVxeGrid({
  formOptions,
  gridOptions,
  gridEvents,
});

// 打开新增表单
const handleAdd = () => {
  userFormRef.value.setData({});
  userFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  userFormRef.value.setData({
    record,
  });
  userFormRef.value.open();
};
// 打开详情
const handleDetail = (record: any) => {
  detailFormRef.value.setData({
    record,
  });
  detailFormRef.value.open();
};
// 打开授权角色
const handleGrantRole = (record: any) => {
  grantRoleRef.value.setData({
    record,
    gridApi,
  });
  grantRoleRef.value.open();
};
// 重置密码
const handleResetPassword = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  resetPassword({ ids }).then(() => {
    message.success('重置密码成功');
    gridApi.reload();
  });
};
const handlePlayUser = (row: any) => {
  playUser({
    userId: row.id,
  }).then((data) => {
    accessStore.setAccessToken(data.token);
    accessStore.setRefreshToken(data.refreshToken);
    message.success('用户扮演成功！');
    const { closeCurrentTab } = useTabs();
    closeCurrentTab();
    setTimeout(() => {
      location.reload();
    }, 600);
  });
};
// 删除
const handleDelete = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  sysUserRemove({ ids }).then(() => {
    message.success('删除成功');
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
              auth: ['admin', 'sys:user:save'],
              onClick: handleAdd.bind(null),
            },
          ]"
          :drop-down-actions="[
            {
              label: '重置密码',
              icon: 'ant-design:setting-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:user:resetPassword'],
              popConfirm: {
                title: `是否重置该用户密码？`,
                confirm: handleResetPassword.bind(null),
              },
            },
            {
              label: '删除',
              icon: 'ant-design:delete-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:user:remove'],
              popConfirm: {
                title: '确定删除吗？',
                confirm: handleDelete.bind(null),
              },
            },
          ]"
        >
          <template #more>
            <Button style="margin-left: 8px">
              批量操作
              <DownOutlined />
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
              auth: ['admin', 'sys:user:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: '编辑',
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:user:save'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: '扮演用户',
              icon: 'ant-design:play-square-outlined',
              auth: ['admin', 'sys:playUser'],
              popConfirm: {
                title: `是否扮演该用户？`,
                confirm: handlePlayUser.bind(null, row),
              },
            },
            {
              label: '授权角色',
              icon: 'ant-design:usergroup-add-outlined',
              auth: ['admin', 'sys:user:grantRole'],
              onClick: handleGrantRole.bind(null, row),
            },
            {
              label: '重置密码',
              icon: 'ant-design:setting-outlined',
              auth: ['admin', 'sys:user:resetPassword'],
              popConfirm: {
                title: `是否重置该用户密码？`,
                confirm: handleResetPassword.bind(null, row),
              },
            },
            {
              label: '删除',
              icon: 'ant-design:delete-outlined',
              auth: ['admin', 'sys:user:remove'],
              popConfirm: {
                title: '确定删除吗？',
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
        />
      </template>
    </Grid>
    <UserForm ref="userFormRef" />
    <DetailForm ref="detailFormRef" />
    <GrantRole ref="grantRoleRef" />
  </Page>
</template>
