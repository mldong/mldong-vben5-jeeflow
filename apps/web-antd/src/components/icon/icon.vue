<script setup lang="ts">
import { computed, h } from 'vue';

import { IconifyIcon as VbenIcon } from '@vben/icons';
import { capitalizeFirstLetter, kebabToCamelCase } from '@vben/utils';

import * as icons from '@ant-design/icons-vue';

const props = defineProps({
  icon: {
    type: String,
    default: '',
  },
});
const iconComp = computed(() => {
  if (props.icon.startsWith('ant-design:')) {
    const icon = capitalizeFirstLetter(
      kebabToCamelCase(props.icon.replace('ant-design:', '')),
    );
    return (icons as any)[icon];
  } else if (props.icon.startsWith('http')) {
    return () => h('img', { src: props.icon, class: 'm-icon__' });
  }
  return '';
});
</script>

<template>
  <component :is="iconComp" v-if="iconComp" />
  <VbenIcon v-else :icon="props.icon" class="m-icon__" />
</template>
<style lang="less" scoped>
.m-icon__ {
  display: inline-flex;
  align-items: center;
  width: 1em;
  height: 1em;
  font-style: normal;
  line-height: 0;
  color: inherit;
  text-align: center;
  text-transform: none;
  vertical-align: -0.125em;
  text-rendering: optimizelegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
</style>
