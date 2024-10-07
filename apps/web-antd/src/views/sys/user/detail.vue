<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

const record = ref();

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange(isOpen) {
    record.value = isOpen ? drawerApi.getData() : null;
  },
});
defineExpose(drawerApi);
</script>
<template>
  <div>
    <Drawer class="w-[600px]" title="用户详情"> 用户详情-{{ record }} </Drawer>
  </div>
</template>
