<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { computed, reactive, ref } from 'vue';

import { useAccess } from '@vben/access';
import { ColPage } from '@vben/common-ui';
import { useIsMobile, useTabs } from '@vben/hooks';
import { $t } from '@vben/locales';
import { useAccessStore, useUserStore } from '@vben/stores';

import { Button, message, Tooltip } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  locked,
  playUser,
  resetPassword,
  sysUserPage,
  sysUserRemove,
  unLocked,
} from '#/api/sys/user';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';
import { gridRefreshRemove } from '#/util/tool';

import DeptTree from './dept-tree.vue';
import DetailForm from './detail.vue';
import UserForm from './form.vue';
import GrantRole from './grant-role.vue';
import { gridSchemas, searchFormSchemas } from './schemas';

const { hasAccessByCodes } = useAccess();
const userStore = useUserStore();
const { isMobile } = useIsMobile();
const accessStore = useAccessStore();
const hasTopTableDropDownActions = ref(false);
const userFormRef = ref();
const detailFormRef = ref();
const grantRoleRef = ref();
const deptIdList = ref([]);
const formOptions: VbenFormProps = {
  ...searchFormSchemas,
  collapsed: true,
  async handleReset() {
    deptIdList.value = [];
    await gridApi.formApi.resetForm();
    const formValues = await gridApi.formApi.getValues();
    gridApi.formApi.setLatestSubmissionValues(formValues);
    gridApi.reload(formValues);
  },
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
      query: async ({ page }) => {
        return await gridApi.formApi.getValues().then(async (values) => {
          return await sysUserPage({
            pageNum: page.currentPage,
            pageSize: page.pageSize,
            m_t_IN_deptId: deptIdList.value,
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

// 打开新增表单
const handleAdd = () => {
  userFormRef.value.setData({
    isUpdate: false,
    gridApi,
  });
  userFormRef.value.open();
};
// 打开编辑表单
const handleEdit = (record: any) => {
  userFormRef.value.setData({
    record,
    isUpdate: true,
    gridApi,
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
    message.success($t('sys.user.resetPasswordSuccess'));
    gridApi.query();
  });
};
// 扮演用户
const handlePlayUser = (row: any) => {
  playUser({
    userId: row.id,
  }).then((data) => {
    accessStore.setAccessToken(data.token);
    accessStore.setRefreshToken(data.refreshToken);
    message.success($t('sys.user.playUserSuccess'));
    const { closeCurrentTab } = useTabs();
    closeCurrentTab();
    setTimeout(() => {
      location.reload();
    }, 600);
  });
};
// 锁定用户
const handleLocked = (record: any) => {
  const ids = [];
  if (record && record.id) {
    ids.push(record.id);
  }
  locked({
    ids,
  }).then(() => {
    message.success($t('sys.user.lockedSuccess'));
    gridApi.query();
  });
};
// 取消锁定用户
const handleUnLocked = (record: any) => {
  const ids = [];
  if (record && record.id) {
    ids.push(record.id);
  }
  unLocked({
    ids,
  }).then(() => {
    message.success($t('sys.user.unLockedSuccess'));
    gridApi.query();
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
    message.success($t('common.deleteSuccess'));
    gridRefreshRemove(gridApi, ids);
  });
};
const onCheck = () => {
  gridApi.reload();
};
const colPageProps = reactive({
  leftCollapsedWidth: computed(() => (isMobile.value ? 0 : 5)),
  leftCollapsible: true,
  leftMaxWidth: 50,
  leftMinWidth: 20,
  leftWidth: computed(() => (isMobile.value ? 0 : 30)),
  resizable: true,
  rightWidth: computed(() => (isMobile.value ? 100 : 70)),
  splitHandle: true,
  splitLine: true,
});
</script>

<template>
  <ColPage auto-content-height v-bind="colPageProps">
    <template #left="{ isCollapsed, expand }">
      <div v-if="isCollapsed" @click="expand">
        <Tooltip :title="$t('sys.user.clickExpandLeft')">
          <Button shape="circle" type="primary">
            <template #icon>
              <Icon class="text-2xl" icon="ant-design:arrow-right" />
            </template>
          </Button>
        </Tooltip>
      </div>
      <div
        v-else
        :style="{ minWidth: '200px' }"
        class="border-border bg-card mr-2 h-full overflow-auto rounded-[var(--radius)] border p-2"
      >
        <DeptTree v-model:value="deptIdList" @check="onCheck" />
      </div>
    </template>
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: $t('common.create'),
              type: 'primary',
              icon: 'ant-design:plus-outlined',
              auth: ['admin', 'sys:user:save'],
              onClick: handleAdd.bind(null),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('sys.user.resetPassword'),
              icon: 'ant-design:setting-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:user:resetPassword'],
              popConfirm: {
                title: $t('sys.user.resetPasswordConfirm'),
                confirm: handleResetPassword.bind(null, false),
              },
            },
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              ifShow: hasTopTableDropDownActions,
              auth: ['admin', 'sys:user:remove'],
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
              auth: ['admin', 'sys:user:detail'],
              onClick: handleDetail.bind(null, row),
            },
            {
              label: $t('common.edit'),
              type: 'link',
              size: 'small',
              auth: ['admin', 'sys:user:update'],
              onClick: handleEdit.bind(null, row),
            },
          ]"
          :drop-down-actions="[
            {
              label: $t('sys.user.playUser'),
              icon: 'ant-design:play-square-outlined',
              auth: ['admin', 'sys:playUser'],
              popConfirm: {
                title: $t('sys.user.playUserConfirm'),
                confirm: handlePlayUser.bind(null, row),
              },
            },
            {
              label: $t('sys.user.resetPassword'),
              icon: 'ant-design:setting-outlined',
              auth: ['admin', 'sys:user:resetPassword'],
              popConfirm: {
                title: $t('sys.user.resetPasswordConfirm'),
                confirm: handleResetPassword.bind(null, row),
              },
            },
            {
              label: $t('sys.user.grantRole'),
              icon: 'ant-design:usergroup-add-outlined',
              auth: ['admin', 'sys:user:grantRole'],
              onClick: handleGrantRole.bind(null, row),
            },
            {
              label: $t('sys.user.locked'),
              icon: 'ant-design:lock-outlined',
              auth: ['admin', 'sys:user:locked'],
              popConfirm: {
                title: $t('sys.user.lockedConfirm'),
                confirm: handleLocked.bind(null, row),
              },
              ifShow() {
                return (
                  hasAccessByCodes(['admin', 'sys:user:locked']) &&
                  row.isLocked === 0
                );
              },
              disabled: userStore.$state.userInfo?.id === row.id,
            },
            {
              label: $t('sys.user.unLocked'),
              icon: 'ant-design:unlock-outlined',
              auth: ['admin', 'sys:user:unLocked'],
              popConfirm: {
                title: $t('sys.user.unLockedConfirm'),
                confirm: handleUnLocked.bind(null, row),
              },
              ifShow() {
                return (
                  hasAccessByCodes(['admin', 'sys:user:unLocked']) &&
                  row.isLocked === 1
                );
              },
              disabled: userStore.$state.userInfo?.id === row.id,
            },
            {
              label: $t('common.delete'),
              icon: 'ant-design:delete-outlined',
              auth: ['admin', 'sys:user:remove'],
              popConfirm: {
                title: $t('common.confirmDelete'),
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
  </ColPage>
</template>
