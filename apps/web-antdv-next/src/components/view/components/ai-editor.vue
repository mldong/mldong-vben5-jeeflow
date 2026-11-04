<script lang="ts" setup>
import EditorView from './editor.vue';

// 历史数据里组件名记为 AiEditor，保留别名指向新的 wangEditor 只读实现
defineOptions({
  name: 'AiEditor',
});
</script>

<template>
  <EditorView v-bind="$attrs" />
</template>
