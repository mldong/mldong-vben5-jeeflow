<script lang="ts" setup>
import type { VbenFormProps, VxeGridListeners, VxeGridProps } from '#/adapter';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { DownOutlined } from '@ant-design/icons-vue';
import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter';
import { resetPassword, sysUserPage, sysUserRemove } from '#/api/sys/user';
import { TableAction } from '#/components/TableAction';

import UserForm from './form.vue';

const hasTopTableDropDownActions = ref(false);
const userFormRef = ref();
const formOptions: VbenFormProps = {
  collapsed: true,
  schema: [
    {
      component: 'Input',
      fieldName: 'm_LIKE_userName',
      label: '用户名',
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_realName',
      label: '姓名',
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_mobilePhone',
      label: '手机号码',
    },
  ],
};

const gridOptions: VxeGridProps<any> = {
  checkboxConfig: {
    highlight: true,
  },
  toolbarConfig: {
    slots: {
      buttons: 'toolbar-buttons',
    },
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
    custom: {
      // 自定义列-图标
      icon: 'vxe-icon-menu',
    },
  },
  columns: [
    { type: 'checkbox', width: 60 },
    { field: 'userName', title: '用户名' },
    { field: 'roleIds', title: '所属角色' },
    { field: 'realName', title: '姓名' },
    { field: 'nickName', title: '昵称' },
    { field: 'sex', title: '性别' },
    { field: 'isLocked', title: '是否锁定' },
    { field: 'mobilePhone', title: '手机号码' },
    { field: 'tel', title: '联系电话' },
    {
      width: 160,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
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
  userFormRef.value.setData(record);
  userFormRef.value.open();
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
              label: '编辑',
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:user:save'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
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
  </Page>
</template>
