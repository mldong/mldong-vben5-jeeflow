<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';

import { useAccessStore } from '@vben/stores';

import { AiEditor } from 'aieditor';

import 'aieditor/dist/style.css';

defineOptions({
  name: 'AiEditor',
  inheritAttrs: false,
});
const props = defineProps({
  value: {
    type: String,
    default: '',
  },
  width: {
    type: [String, Number],
    default: '100%',
  },
  height: {
    type: [String, Number],
    default: '500px',
  },
  editorConfig: {
    type: Object,
    default: () => {
      return {};
    },
  },
});
const emits = defineEmits(['update:value']);
const content = computed({
  get() {
    return props.value;
  },
  set(val: boolean) {
    emits('update:value', val);
  },
});
const divRef = ref();
let aiEditor: AiEditor | null = null;
const accessStore = useAccessStore();

onMounted(() => {
  aiEditor = new AiEditor({
    element: divRef.value as Element,
    placeholder: '点击输入内容...',
    content: content.value,
    contentIsMarkdown: false,
    toolbarExcludeKeys: ['ai'],
    textSelectionBubbleMenu: {
      enable: false,
      items: ['Bold', 'Italic', 'Underline', 'Strike', 'code', 'comment'],
    },
    attachment: {
      uploadUrl: `${import.meta.env.VITE_GLOB_API_URL}/sys/fileInfo/upload`,
      uploadFormName: 'file', // 上传时的文件表单名称
      uploadHeaders: () => {
        const mHeaders = {
          Authorization: `Bearer ${accessStore.accessToken}`,
        };
        return mHeaders;
      },
      uploaderEvent: {
        onSuccess: (file, response) => {
          // 监听附件上传成功
          // 注意：
          // 1、如果此方法返回 false，则附件不会被插入到编辑器
          // 2、可以在这里返回一个新的 json 给编辑器
          return {
            errorCode: response.code,
            data: {
              href: response.data.fullUrl,
              fileName: file.name,
            },
          };
        },
      },
    },
    ...props.editorConfig,
  });
});
onUnmounted(() => {
  aiEditor && aiEditor.destroy();
});
watch(
  () => content.value,
  (newValue) => {
    aiEditor?.setMarkdownContent(newValue);
  },
);
defineExpose({
  getAiEditor() {
    return aiEditor;
  },
});
</script>

<template>
  <div ref="divRef" :style="{ width, height }"></div>
</template>
<style lang="less">
aie-footer {
  display: none !important;
}
.aie-container {
  .tippy-box {
    // 对包含特定元素的 .tippy-content 应用 padding: 0
    .tippy-content:has(.aie-popover),
    .tippy-content:has(aie-bubble-text),
    .tippy-content:has(.aie-dropdown-container),
    .tippy-content:has(aie-bubble-image) {
      padding: 0;
    }
  }
}
</style>
