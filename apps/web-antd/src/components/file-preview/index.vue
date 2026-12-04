<script lang="ts" setup>
import { ref, watch } from 'vue';

import { Alert, Drawer, Spin } from 'ant-design-vue';

import {
  downloadFile,
  downloadFileByFileInfoId,
  guessKind,
  isMarkdownName,
  loadFileBlob,
  loadFileBlobByPost,
  nameFromUrl,
  nameWithExt,
  PREVIEW_UNSUPPORTED_HINT,
  readAsText,
  renderMarkdownToHtmlDoc,
  withUtf8,
} from './preview';

const props = defineProps<{
  fileInfoId?: string;
  filename?: string;
  open: boolean;
  previewType?: string;
  url?: string;
  watermark?: number;
}>();
const emit = defineEmits<{ 'update:open': [value: boolean] }>();

const loading = ref(false);
const error = ref('');
const kind = ref('');
const text = ref('');
const blobUrl = ref('');

function resolveKind() {
  const guessed = guessKind(props.filename);
  // 后端把 md 归在 text（previewType='text'），按文件名升级成 md 渲染
  if (
    (!props.previewType || props.previewType === 'text') &&
    isMarkdownName(props.filename)
  ) {
    return 'md';
  }
  return props.previewType && props.previewType !== 'other'
    ? props.previewType
    : guessed;
}

async function load() {
  error.value = '';
  text.value = '';
  blobUrl.value = '';
  kind.value = resolveKind();
  if (!props.fileInfoId && !props.url) {
    error.value = '没有可预览的内容';
    return;
  }
  loading.value = true;
  const blob = props.fileInfoId
    ? await loadFileBlobByPost('/sys/fileInfo/download', {
        fileInfoId: props.fileInfoId,
      })
    : await loadFileBlob(props.url);
  loading.value = false;
  if (!blob) {
    error.value = '文件取不到内容（服务未响应或文件已不存在）';
    return;
  }
  // 在线新建的正文实际是纯文本存成 .html，按后缀判定渲染方式
  if (kind.value === 'text' && /\.html?$/i.test(props.filename || '')) {
    kind.value = 'html';
    blobUrl.value = URL.createObjectURL(withUtf8(blob, 'text/html'));
    return;
  }
  if (kind.value === 'text') {
    text.value = await readAsText(blob);
    return;
  }
  if (kind.value === 'md') {
    const raw = await readAsText(blob);
    blobUrl.value = URL.createObjectURL(
      withUtf8(new Blob([renderMarkdownToHtmlDoc(raw)]), 'text/html'),
    );
    return;
  }
  blobUrl.value = URL.createObjectURL(withUtf8(blob));
}

watch(
  () => [props.open, props.fileInfoId, props.url],
  () => {
    if (props.open) load();
  },
  { immediate: true },
);

function close() {
  if (blobUrl.value) URL.revokeObjectURL(blobUrl.value);
  blobUrl.value = '';
  emit('update:open', false);
}

function handleDownload() {
  if (props.fileInfoId) {
    downloadFileByFileInfoId(props.fileInfoId, nameWithExt(props.filename));
  } else {
    downloadFile(props.url, nameFromUrl(props.url, props.filename));
  }
}
</script>
<template>
  <Drawer
    :open="props.open"
    :title="`预览${filename ? ` · ${filename}` : ''}`"
    width="62%"
    @close="close"
  >
    <Spin :spinning="loading">
      <Alert
        v-if="error"
        class="mb-2"
        type="warning"
        :message="error"
        show-icon
      />
      <div
        class="preview-body relative overflow-auto rounded border border-border"
        style="min-height: 320px"
      >
        <pre v-if="kind === 'text' && !error" class="preview-text">{{
          text
        }}</pre>
        <iframe
          v-else-if="kind === 'html' && blobUrl"
          :src="blobUrl"
          class="h-[calc(100vh-190px)] w-full border-0"
          sandbox=""
          title="文档预览"
        ></iframe>
        <iframe
          v-else-if="kind === 'md' && blobUrl"
          :src="blobUrl"
          class="h-[calc(100vh-190px)] w-full border-0"
          sandbox=""
          title="文档预览"
        ></iframe>
        <img
          v-else-if="kind === 'image' && blobUrl"
          :src="blobUrl"
          alt="文档预览"
          class="mx-auto max-h-[calc(100vh-190px)] max-w-full object-contain"
        />
        <iframe
          v-else-if="kind === 'pdf' && blobUrl"
          :src="blobUrl"
          class="h-[calc(100vh-190px)] w-full border-0"
          title="文档预览"
        ></iframe>
        <div v-else-if="!loading" class="p-4 text-muted-foreground">
          {{ PREVIEW_UNSUPPORTED_HINT }}。
        </div>
        <div v-if="watermark === 1" class="watermark" aria-hidden="true">
          <span v-for="n in 12" :key="n">内部资料 · 禁止外传</span>
        </div>
      </div>
    </Spin>
    <template #footer>
      <div class="flex justify-end gap-2">
        <a @click="handleDownload">下载原文件</a>
      </div>
    </template>
  </Drawer>
</template>
<style scoped>
.preview-text {
  min-height: 320px;
  padding: 12px 16px;
  margin: 0;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.7;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.watermark {
  position: absolute;
  inset: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 48px;
  align-content: space-around;
  pointer-events: none;
}

.watermark span {
  font-size: 16px;
  color: rgb(0 0 0 / 12%);
  text-align: center;
  transform: rotate(-24deg);
}
</style>
