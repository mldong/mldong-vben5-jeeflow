<script lang="ts" setup>
import ApiCheckboxClassGroup from '#/components/form/components/api-checkbox-class-group.vue';

defineProps<{
  /** 获取options数据的函数 */
  api: ((arg?: any) => Promise<any[] | Record<string, any>>) | string;
}>();
</script>
<template>
  <ApiCheckboxClassGroup :api="api" :readonly="true" />
</template>
