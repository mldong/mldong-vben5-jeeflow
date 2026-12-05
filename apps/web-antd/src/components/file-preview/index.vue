<script lang="ts" setup>
import { computed, ref, watch } from 'vue';

import { Alert, Button, Drawer, Spin } from 'ant-design-vue';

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
  externalPreviewUrl?: string;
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
  // 后端对内置不支持的类型下发 kkFileView 地址，直接走外部预览
  if (props.externalPreviewUrl) return 'external';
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
  resetZoom();
  kind.value = resolveKind();
  // 外部预览不需要取流，直接由 iframe 加载预览服务页面
  if (props.externalPreviewUrl) return;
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
  () => [props.open, props.fileInfoId, props.url, props.externalPreviewUrl],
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

const MIN_SCALE = 1;
const MAX_SCALE = 4;
const scale = ref(1);
const tx = ref(0);
const ty = ref(0);
const imageStyle = computed(() => ({
  transform: `translate(${tx.value}px, ${ty.value}px) scale(${scale.value})`,
  cursor: scale.value > 1 ? 'grab' : 'zoom-in',
}));

function setScale(next: number) {
  scale.value = Math.min(
    MAX_SCALE,
    Math.max(MIN_SCALE, Math.round(next * 100) / 100),
  );
  if (scale.value === 1) {
    tx.value = 0;
    ty.value = 0;
  }
}
function zoomBy(delta: number) {
  setScale(scale.value + delta);
}
function resetZoom() {
  setScale(1);
}
function toggleZoom() {
  setScale(scale.value === 1 ? 2 : 1);
}
function onWheel(event: WheelEvent) {
  setScale(scale.value + (event.deltaY < 0 ? 0.2 : -0.2));
}
let drag: null | { tx: number; ty: number; x: number; y: number } = null;
function onPointerDown(event: PointerEvent) {
  if (scale.value <= 1) return;
  drag = { tx: tx.value, ty: ty.value, x: event.clientX, y: event.clientY };
  (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
}
function onPointerMove(event: PointerEvent) {
  if (!drag) return;
  tx.value = drag.tx + (event.clientX - drag.x);
  ty.value = drag.ty + (event.clientY - drag.y);
}
function onPointerUp() {
  drag = null;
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
    <div class="preview-wrap">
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
        >
          <pre v-if="kind === 'text' && !error" class="preview-text">{{
            text
          }}</pre>
          <iframe
            v-else-if="kind === 'html' && blobUrl"
            :src="blobUrl"
            class="h-full w-full border-0"
            sandbox=""
            title="文档预览"
          ></iframe>
          <iframe
            v-else-if="kind === 'md' && blobUrl"
            :src="blobUrl"
            class="h-full w-full border-0"
            sandbox=""
            title="文档预览"
          ></iframe>
          <div
            v-else-if="kind === 'image' && blobUrl"
            class="image-stage"
            @pointerdown="onPointerDown"
            @pointermove="onPointerMove"
            @pointerup="onPointerUp"
            @pointercancel="onPointerUp"
            @wheel.prevent="onWheel"
          >
            <img
              :src="blobUrl"
              alt="文档预览"
              class="image-zoom"
              :style="imageStyle"
              draggable="false"
              @dblclick="toggleZoom"
            />
            <div class="zoom-bar">
              <Button
                size="small"
                :disabled="scale <= 1"
                @click.stop="zoomBy(-0.2)"
              >
                −
              </Button>
              <span class="zoom-value">{{ Math.round(scale * 100) }}%</span>
              <Button
                size="small"
                :disabled="scale >= 4"
                @click.stop="zoomBy(0.2)"
              >
                +
              </Button>
              <Button size="small" @click.stop="resetZoom">适应</Button>
            </div>
          </div>
          <iframe
            v-else-if="kind === 'pdf' && blobUrl"
            :src="blobUrl"
            class="h-full w-full border-0"
            title="文档预览"
          ></iframe>
          <iframe
            v-else-if="kind === 'external' && externalPreviewUrl"
            :src="externalPreviewUrl"
            class="h-full w-full border-0"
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
    </div>
    <template #footer>
      <div class="flex justify-end gap-2">
        <a @click="handleDownload">下载原文件</a>
      </div>
    </template>
  </Drawer>
</template>
<style scoped>
/* 让预览区吃满 Drawer body 的剩余高度，不再按 vh 估算 */
.preview-wrap {
  height: 100%;
}

.preview-wrap :deep(.ant-spin-nested-loading),
.preview-wrap :deep(.ant-spin-container) {
  height: 100%;
}

.preview-wrap :deep(.ant-spin-container) {
  display: flex;
  flex-direction: column;
}

.preview-body {
  flex: 1 1 auto;
  min-height: 320px;
}

.image-stage {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  touch-action: none;
}

.image-zoom {
  max-width: 100%;
  max-height: 100%;
  user-select: none;
  object-fit: contain;
  transform-origin: center center;
  transition: transform 0.12s ease-out;
  -webkit-user-drag: none;
}

.zoom-bar {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: flex;
  gap: 6px;
  align-items: center;
  padding: 4px 8px;
  background: rgb(0 0 0 / 55%);
  border-radius: 8px;
}

.zoom-value {
  min-width: 44px;
  font-size: 12px;
  color: #fff;
  text-align: center;
}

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
