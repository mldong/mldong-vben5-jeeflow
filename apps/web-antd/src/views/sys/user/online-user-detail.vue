<script lang="ts" setup>
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { h, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import { kickoutByTokenValue, logoutByTokenValue } from '#/api/sys/user';
import { TableAction } from '#/components/table-action';
import { getRelativeTime } from '#/util/tool';

const emits = defineEmits(['reload']);
const record = ref();
const [Modal, modalApi] = useVbenModal({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? modalApi.getData()?.record : {};
    if (isOpen) {
      dataSource.value = record.value.tokenList || [];
    }
  },
});

const dataSource = ref([]);
const handlePage = (params: any) => {
  const { pageNum, pageSize } = params;
  return Promise.resolve({
    recordCount: dataSource.value.length,
    totalPage: Math.ceil(dataSource.value.length / pageSize),
    rows: dataSource.value.slice((pageNum - 1) * pageSize, pageNum * pageSize),
  });
};
const gridOptions: VxeGridProps<any> = {
  columns: [
    {
      field: 'tokenValue',
      title: $t('sys.onlineUser.tokenValue'),
      minWidth: 80,
    },
    {
      field: 'loginTime',
      title: $t('sys.onlineUser.loginTime'),
      minWidth: 80,
      slots: {
        default: ({ row }) => {
          return h('div', { class: 'text-center' }, [
            h('span', `${row.loginTime} - `),
            h(
              'span',
              {
                style: {
                  color: 'green',
                },
              },
              getRelativeTime(row.loginTime),
            ),
          ]);
        },
      },
    },
    { field: 'loginIp', title: $t('sys.onlineUser.loginIp'), minWidth: 80 },
    {
      field: 'loginBrowser',
      title: $t('sys.onlineUser.browser'),
      minWidth: 80,
    },
    {
      field: 'expireTime',
      minWidth: 80,
      title: $t('sys.onlineUser.tokenExpires'),
      slots: {
        default: ({ row }) => {
          return h('div', { class: 'text-center' }, [
            h('span', `${row.expireTime} - `),
            h(
              'span',
              {
                style: {
                  color: 'green',
                },
              },
              getRelativeTime(row.expireTime),
            ),
          ]);
        },
      },
    },
    {
      width: 160,
      title: $t('common.operation'),
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
  toolbarConfig: {
    refresh: false, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
    // slots: {
    //   buttons: 'toolbar-buttons',
    // },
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
      query: async ({ page }, formValues) => {
        return await handlePage({
          pageNum: page.currentPage,
          pageSize: page.pageSize,
          ...formValues,
        });
      },
    },
  },
};
const gridEvents: VxeGridListeners<any> = {};
const [Grid, gridApi] = useVbenVxeGrid({
  gridOptions,
  gridEvents,
});
const handleDelete = (record: any, type: string) => {
  const ids: any = [];
  if (record && record.tokenValue) {
    ids.push(record.tokenValue);
  }
  const api =
    type === 'logoutByTokenValue' ? logoutByTokenValue : kickoutByTokenValue;
  const msg =
    type === 'logoutByTokenValue'
      ? $t('sys.onlineUser.logoutSuccess')
      : $t('sys.onlineUser.kickoutSuccess');
  api({
    ids,
  }).then(() => {
    message.success(msg);
    dataSource.value = dataSource.value.filter(
      (item: any) => !ids.includes(item.tokenValue),
    );
    gridApi.reload();
    emits('reload');
  });
};
defineExpose(modalApi);
</script>
<template>
  <Modal class="w-[60%]" :title="$t('sys.onlineUser.title')">
    <Grid>
      <template #toolbar-actions>
        {{
          $t('sys.onlineUser.loggedInClients', {
            userName: record.userName,
            realName: record.realName,
            count: record.tokenList?.length,
          })
        }}
      </template>
      <template #ACTION="{ row }">
        <TableAction
          :actions="[
            {
              label: $t('sys.onlineUser.kickout'),
              size: 'small',
              popConfirm: {
                title: $t('sys.onlineUser.kickoutConfirm'),
                confirm: handleDelete.bind(null, row, 'kickoutByTokenValue'),
              },
              disabled: row.isCurrentUser || row.superAdmin,
              tooltip:
                row.isCurrentUser || row.superAdmin
                  ? $t('sys.onlineUser.kickoutDenied')
                  : undefined,
              auth: ['admin', 'sys:user:kickoutByTokenValue'], // 根据权限控制是否显示: 有权限，会显示
            },
            {
              label: $t('sys.onlineUser.logout'),
              size: 'small',
              popConfirm: {
                title: $t('sys.onlineUser.logoutConfirm'),
                confirm: handleDelete.bind(null, row, 'logoutByTokenValue'),
              },
              disabled: row.isCurrentUser || row.superAdmin,
              tooltip:
                row.isCurrentUser || row.superAdmin
                  ? $t('sys.onlineUser.logoutDenied')
                  : undefined,
              auth: ['admin', 'sys:user:logoutByTokenValue'], // 根据权限控制是否显示: 有权限，会显示
            },
          ]"
        />
      </template>
      <template #toolbar-tools></template>
    </Grid>
  </Modal>
</template>
