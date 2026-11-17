<script lang="ts" setup>
import type { IDomEditor, IToolbarConfig } from '@wangeditor-next/editor';

import { computed, markRaw, onBeforeUnmount, shallowRef, watch } from 'vue';

import { useVModel } from '@vueuse/core';
import { Editor, Toolbar } from '@wangeditor-next/editor-for-vue';

import { uploadFile } from '#/api/sys/file-info';
import { $t } from '#/locales';

import { isRiskyHtml, sanitizeHtml } from './editor-paste-guard';

import './editor-attachment';

import '@wangeditor-next/editor/dist/css/style.css';

defineOptions({
  name: 'Editor',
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
  disabled: {
    type: Boolean,
    default: false,
  },
  placeholder: {
    type: String,
    default: '',
  },
});
const emits = defineEmits(['update:value']);
const mValue = useVModel(props, 'value', emits, {
  defaultValue: props.value,
  passive: true,
});

const editorRef = shallowRef<IDomEditor>();

const toolbarConfig: Partial<IToolbarConfig> = {
  insertKeys: {
    index: 27,
    keys: ['uploadAttachment'],
  },
};

type InsertFn = (...args: any[]) => void;

function uploadAndInsert(
  file: File,
  insertFn: InsertFn,
  buildArgs: (url: string, file: File) => any[],
) {
  // 上传失败的提示已由请求拦截器统一处理，这里只在拿到地址时插入
  uploadFile({ file })
    .then((data: any) => {
      const url = data?.fullUrl || data?.url;
      if (url) {
        insertFn(...buildArgs(url, file));
      }
    })
    .catch(() => {});
}

const editorConfig = computed(() => ({
  placeholder: props.placeholder || $t('component.editor.placeholder'),
  readOnly: props.disabled === true,
  MENU_CONF: {
    // 图片 insertFn(src, alt, href)
    uploadImage: {
      customUpload: (file: File, insertFn: InsertFn) =>
        uploadAndInsert(file, insertFn, (url, f) => [url, f.name, url]),
    },
    // 视频 insertFn(src, poster)
    uploadVideo: {
      customUpload: (file: File, insertFn: InsertFn) =>
        uploadAndInsert(file, insertFn, (url) => [url]),
    },
    // 附件 insertFn(fileName, link)，与图片/视频不同序
    uploadAttachment: {
      customUpload: (file: File, insertFn: InsertFn) =>
        uploadAndInsert(file, insertFn, (url, f) => [f.name, url]),
    },
  },
}));

const handleCreated = (editor: IDomEditor) => {
  editorRef.value = markRaw(editor);
};

// customPaste 不能写进 defaultConfig（官方 wrapper 会 throw），走组件事件
const handleCustomPaste = (
  editor: IDomEditor,
  event: ClipboardEvent,
  resolve: (handled: boolean) => void,
) => {
  const html = event.clipboardData?.getData('text/html') ?? '';
  if (!html || !isRiskyHtml(html)) {
    resolve(true); // 常规粘贴仍走引擎默认通道
    return;
  }
  editor.dangerouslyInsertHtml(sanitizeHtml(html));
  resolve(false);
};

watch(
  () => props.disabled,
  (disabled) => {
    const editor = editorRef.value;
    if (!editor) return;
    if (disabled) {
      editor.disable();
    } else {
      editor.enable();
    }
  },
);

// 官方 editor-for-vue 卸载时不销毁实例，这里补上
onBeforeUnmount(() => {
  editorRef.value?.destroy();
});

defineExpose({
  getEditor() {
    return editorRef.value;
  },
});
</script>

<template>
  <div class="m-wangeditor" :style="{ width }">
    <Toolbar
      :editor="editorRef"
      :default-config="toolbarConfig"
      mode="default"
    />
    <!-- 工具栏与正文必须是同一父节点下的兄弟，否则 wangEditor 的全屏会报
         "toolbar DOM parent is not equal to textarea DOM parent" -->
    <Editor
      v-model="mValue"
      :default-config="editorConfig"
      :style="{ height, overflowY: 'auto' }"
      mode="default"
      @on-created="handleCreated"
      @custom-paste="handleCustomPaste"
    />
  </div>
</template>

<style lang="less">
.m-wangeditor {
  border: 1px solid #d9d9d9;
  border-radius: 4px;
}

/* 全屏容器只给 position:fixed 不给层级，会被布局头部/侧栏（z-index 200/201）盖住顶左两条边带 */
.w-e-full-screen-container {
  z-index: 1000;
}
</style>
