<script setup lang="ts">
import { AccessControl } from '@vben/access';
import { Page } from '@vben/common-ui';

import { Button } from 'ant-design-vue';
</script>
<template>
  <Page>
    角色管理
    <AccessControl :codes="['admin', 'sys:role:save']" type="code">
      <Button type="primary">添加按钮</Button>
    </AccessControl>
    <AccessControl :codes="['sys:role:remove']" type="code">
      <Button type="primary">删除按钮</Button>
    </AccessControl>
  </Page>
</template>
<style lang="less" scoped></style>
