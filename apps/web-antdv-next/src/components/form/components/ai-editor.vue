<script lang="ts" setup>
import Editor from './editor.vue';

// 历史数据里组件名记为 AiEditor，保留别名指向新的 wangEditor 实现
defineOptions({
  name: 'AiEditor',
});
</script>

<template>
  <Editor v-bind="$attrs" />
</template>
