<script lang="ts" setup>
import { useVbenDrawer } from '@vben/common-ui';

import SchemaFieldIndex from '../schema-field/index.vue';

const [Drawer, DrawerApi] = useVbenDrawer({});
defineExpose(DrawerApi);
</script>
<template>
  <div>
    <Drawer class="w-[70%]" title="模型字段管理">
      <SchemaFieldIndex />
    </Drawer>
  </div>
</template>
<style lang="less" scoped></style>
