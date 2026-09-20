<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';
import type { VxeGridListeners, VxeGridProps } from '#/adapter/vxe-table';

import { ref } from 'vue';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Button, message } from 'ant-design-vue';

import { useVbenVxeGrid } from '#/adapter/vxe-table';
import {
  sysMessagePage,
  sysMessageRemove,
  sysMessageSetRead,
} from '#/api/sys/message';
import { Icon } from '#/components/icon';
import { TableAction } from '#/components/table-action';
import { router } from '#/router';
import { gridRefreshRemove } from '#/util/tool';

import { gridSchemas, searchFormSchemas } from './schemas';

const hasTopTableDropDownActions = ref(false);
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
        return await sysMessagePage({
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
// 删除
const handleDelete = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  sysMessageRemove({ ids }).then(() => {
    message.success($t('common.deleteSuccess'));
    gridRefreshRemove(gridApi, ids);
  });
};
// 设置已读
const handleSetRead = (row: any) => {
  let ids = [];
  if (row) {
    ids.push(row.id);
  } else {
    ids = gridApi.grid.getCheckboxRecords().map((item) => item.id);
  }
  sysMessageSetRead({ ids }).then(() => {
    message.success($t('sys.message.setReadSuccess'));
    gridApi.query();
  });
};
const navigateTo = (message: any) => {
  let link = message.url;
  const query: any = {};

  // 判断是否为外部链接
  if (
    !(
      message.url &&
      (message.url.startsWith('http://') || message.url.startsWith('https://'))
    )
  ) {
    // 是内部链接，解析URL并提取查询参数
    try {
      // 添加一个基础URL用于解析相对路径
      const fullUrl = message.url.startsWith('/')
        ? new URL(message.url, window.location.origin).href
        : message.url;

      const urlObj = new URL(fullUrl);
      link = urlObj.pathname; // 获取路径部分

      // 提取查询参数
      for (const [key, value] of urlObj.searchParams) {
        query[key] = value;
      }
    } catch (error) {
      // 如果URL解析失败，保持原样
      console.warn('Failed to parse URL:', message.url, error);
      link = message.url;
    }
  }
  if (link.startsWith('http://') || link.startsWith('https://')) {
    // 外部链接，在新标签页打开
    window.open(link, '_blank');
  } else {
    // 内部路由链接，支持 query 参数和 state
    router.push({
      path: link,
      query: {
        ...query,
        ...message.ext?.query,
      }, // 解析出的查询参数
      state: message.ext?.state,
    });
  }
};
</script>

<template>
  <Page auto-content-height>
    <Grid>
      <template #toolbar-buttons>
        <TableAction
          :actions="[
            {
              label: $t('sys.message.batchSetRead'),
              type: 'primary',
              disabled: !hasTopTableDropDownActions,
              icon: 'ant-design:setting-outlined',
              popConfirm: {
                title: $t('sys.message.batchSetReadConfirm'),
                confirm: handleSetRead.bind(null, false),
              },
            },
            {
              label: $t('sys.message.batchDelete'),
              type: 'primary',
              disabled: !hasTopTableDropDownActions,
              icon: 'ant-design:delete-outlined',
              popConfirm: {
                title: $t('sys.message.batchDeleteConfirm'),
                confirm: handleDelete.bind(null, false),
              },
            },
            {
              label: $t('sys.message.setAllRead'),
              type: 'primary',
              icon: 'ant-design:setting-outlined',
              popConfirm: {
                title: $t('sys.message.setAllReadConfirm'),
                confirm: handleSetRead.bind(null, false),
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
              label: $t('sys.message.setRead'),
              type: 'link',
              size: 'small',
              disabled: row.isRead === 1,
              onClick: handleSetRead.bind(null, row),
            },
            {
              label: $t('common.delete'),
              type: 'link',
              size: 'small',
              popConfirm: {
                title: $t('common.confirmDelete'),
                confirm: handleDelete.bind(null, row),
              },
            },
          ]"
          :drop-down-actions="[]"
        />
      </template>
      <template #m-title="{ row }">
        <TableAction
          v-if="row.url"
          :actions="[
            {
              label: row.title,
              type: 'link',
              size: 'small',
              onClick: () => {
                navigateTo(row);
              },
            },
          ]"
        />
        <span v-else>{{ row.title }}</span>
      </template>
    </Grid>
  </Page>
</template>
