<script setup lang="ts">
import { AccessControl, useAccess } from '@vben/access';
import { Page } from '@vben/common-ui';

import { Button, Space } from 'ant-design-vue';

const { hasAccessByCodes } = useAccess();
</script>
<template>
  <Page>
    角色管理
    <Space>
      <AccessControl :codes="['admin', 'sys:role:save']" type="code">
        <Button type="primary">添加按钮</Button>
      </AccessControl>
      <AccessControl :codes="['sys:role:remove']" type="code">
        <Button type="primary">删除按钮</Button>
      </AccessControl>
      <Button v-if="hasAccessByCodes(['sys:role:update'])" type="primary">
        修改按钮
      </Button>
      <Button v-if="hasAccessByCodes(['sys:post:save'])" type="primary">
        添加岗位
      </Button>
      <Button type="primary" v-access:code="['admin', 'sys:dept:save']">
        添加部门
      </Button>
      <Button type="primary" v-access:code="['admin', 'sys:dept:update']">
        修改部门
      </Button>
    </Space>
  </Page>
</template>
<style lang="less" scoped></style>
