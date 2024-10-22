<script setup lang="ts">
import { computed } from 'vue';

import { capitalizeFirstLetter, kebabToCamelCase } from '@vben/utils';

import * as icons from '@element-plus/icons-vue';
import { ElIcon } from 'element-plus';

const props = defineProps({
  icon: {
    type: String,
    default: '',
  },
});
const iconComp = computed(() => {
  if (props.icon.startsWith('ep:')) {
    const icon = capitalizeFirstLetter(
      kebabToCamelCase(props.icon.replace('ep:', '')),
    );
    return (icons as any)[icon];
  }
  return '';
});
</script>

<template>
  <ElIcon>
    <component :is="iconComp" v-if="iconComp" />
  </ElIcon>
</template>
