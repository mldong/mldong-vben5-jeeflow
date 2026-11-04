<script lang="ts" setup>
import type { IDomEditor } from '@wangeditor-next/editor';

import { markRaw, onBeforeUnmount, ref, shallowRef, watch } from 'vue';

import { Editor } from '@wangeditor-next/editor-for-vue';

import '@wangeditor-next/editor/dist/css/style.css';

defineOptions({
  inheritAttrs: false,
});

const props = defineProps({
  value: {
    type: String,
    default: '',
  },
});

const html = ref(props.value);
const editorRef = shallowRef<IDomEditor>();

// 详情抽屉的值是异步到达的，只取一次快照会永远空白
watch(
  () => props.value,
  (val) => {
    html.value = val ?? '';
  },
);

const handleCreated = (editor: IDomEditor) => {
  editorRef.value = markRaw(editor);
};

// 官方 editor-for-vue 卸载时不销毁实例，这里补上
onBeforeUnmount(() => {
  editorRef.value?.destroy();
});
</script>

<template>
  <div class="m-wangeditor-view">
    <Editor
      v-model="html"
      :default-config="{ readOnly: true, autoFocus: false }"
      mode="default"
      @on-created="handleCreated"
    />
  </div>
</template>
