<script lang="ts" setup>
import type { SiteConfigModel } from '#/views/sys/config/site-config';

import { computed, reactive, ref, watch } from 'vue';

import { useAppConfig } from '@vben/hooks';

import { useClipboard } from '@vueuse/core';
import {
  Alert,
  Button,
  Input,
  message,
  Modal,
  RadioButton,
  RadioGroup,
  Switch,
  Upload,
} from 'ant-design-vue';

import { uploadFile } from '#/api/sys/file-info';
import { $t } from '#/locales';
import {
  createDefaultSiteConfigModel,
  parseSiteConfigModel,
  resolveSiteAssetUrl,
  serializeSiteConfigModel,
  SITE_ASSET_OBJECT_TYPE,
} from '#/views/sys/config/site-config';

const props = withDefaults(
  defineProps<{
    value?: string;
  }>(),
  {
    value: '',
  },
);
const emit = defineEmits<{
  'update:value': [value: string];
}>();
const IMAGE_FIELDS = ['logo', 'logoDark', 'favicon'] as const;
type ImageField = (typeof IMAGE_FIELDS)[number];
type ImageMode = 'upload' | 'url';

const model = reactive<SiteConfigModel>(createDefaultSiteConfigModel());
const imageModes = reactive<Record<ImageField, ImageMode>>({
  favicon: 'upload',
  logo: 'upload',
  logoDark: 'upload',
});
const uploading = reactive<Record<ImageField, boolean>>({
  favicon: false,
  logo: false,
  logoDark: false,
});
const uploadFullUrls = reactive<Record<ImageField, string>>({
  favicon: '',
  logo: '',
  logoDark: '',
});
const uploadRelativeUrls = reactive<Record<ImageField, string>>({
  favicon: '',
  logo: '',
  logoDark: '',
});
const previewErrors = reactive<Record<ImageField, boolean>>({
  favicon: false,
  logo: false,
  logoDark: false,
});
const uploadErrorMessages = reactive<Record<ImageField, string>>({
  favicon: '',
  logo: '',
  logoDark: '',
});

const showJsonModal = ref(false);
const { copy } = useClipboard({ legacy: true });

const appConfig = useAppConfig(import.meta.env, import.meta.env.PROD);
const apiBase = computed(() => String(appConfig.apiURL ?? '').trim());

let lastSerialized = '';
let initialized = false;

function modeFromAsset(value: string): ImageMode {
  const asset = String(value ?? '').trim();
  if (!asset) {
    return 'upload';
  }
  if (/^(?:https?:)?\/\//i.test(asset) || asset.startsWith('/')) {
    return 'url';
  }
  return 'upload';
}

function emitSerialized() {
  const serialized = serializeSiteConfigModel(model);
  if (serialized === lastSerialized) {
    return;
  }
  lastSerialized = serialized;
  emit('update:value', serialized);
}

function applyIncoming(raw?: string) {
  const incoming = typeof raw === 'string' ? raw : '';
  if (initialized && incoming === lastSerialized) {
    return;
  }
  initialized = true;
  const parsed = parseSiteConfigModel(incoming);
  model.title = parsed.title;
  model.logo = parsed.logo;
  model.logoDark = parsed.logoDark;
  model.favicon = parsed.favicon;
  model.loginTitle = parsed.loginTitle;
  model.loginDesc = parsed.loginDesc;
  model.copyright.enable = parsed.copyright.enable;
  model.copyright.companyName = parsed.copyright.companyName ?? '';
  model.copyright.companySiteLink = parsed.copyright.companySiteLink ?? '';
  model.copyright.date = parsed.copyright.date ?? '';
  model.copyright.icp = parsed.copyright.icp ?? '';
  model.copyright.icpLink = parsed.copyright.icpLink ?? '';
  model.copyright.extra = parsed.copyright.extra;
  model.extra = parsed.extra;
  for (const field of IMAGE_FIELDS) {
    imageModes[field] = modeFromAsset(parsed[field]);
    uploadFullUrls[field] = '';
    uploadRelativeUrls[field] = '';
    uploading[field] = false;
    previewErrors[field] = false;
    uploadErrorMessages[field] = '';
  }
  lastSerialized = serializeSiteConfigModel(model);
}

watch(
  () => props.value,
  (value) => {
    applyIncoming(value);
  },
  { immediate: true },
);

watch(
  model,
  () => {
    emitSerialized();
  },
  { deep: true },
);

function previewSrc(field: ImageField): string {
  const value = String(model[field] ?? '').trim();
  if (!value) {
    return '';
  }
  if (
    uploadRelativeUrls[field] === value &&
    uploadFullUrls[field] &&
    !previewErrors[field]
  ) {
    return uploadFullUrls[field];
  }
  return resolveSiteAssetUrl(value, apiBase.value);
}

function resetPreviewState(field: ImageField) {
  previewErrors[field] = false;
  uploadErrorMessages[field] = '';
}

async function handleUpload(field: ImageField, options: any) {
  const file = options?.file as File | undefined;
  if (!file) {
    return;
  }
  uploading[field] = true;
  resetPreviewState(field);
  try {
    const data: any = await uploadFile({
      file,
      objectType: SITE_ASSET_OBJECT_TYPE,
      persist: 1,
    });
    const relative = String(data?.url ?? '').trim();
    const full = String(data?.fullUrl ?? '').trim();
    const value = relative || full;
    if (!value) {
      uploadErrorMessages[field] = $t('sys.siteConfigEditor.uploadFailed');
      options?.onError?.(new Error('empty upload url'));
      return;
    }
    model[field] = value;
    uploadRelativeUrls[field] = relative || value;
    uploadFullUrls[field] = full;
    options?.onSuccess?.(data);
    message.success($t('sys.siteConfigEditor.uploadSuccess'));
  } catch (error: any) {
    uploadErrorMessages[field] = String(
      error?.msg || error?.message || $t('sys.siteConfigEditor.uploadFailed'),
    );
    options?.onError?.(error);
  } finally {
    uploading[field] = false;
  }
}

const prettyJson = computed(() => {
  try {
    return JSON.stringify(JSON.parse(serializeSiteConfigModel(model)), null, 2);
  } catch {
    return serializeSiteConfigModel(model);
  }
});

async function copyJson() {
  try {
    await copy(prettyJson.value);
    message.success($t('sys.siteConfigEditor.copySuccess'));
  } catch {
    message.error($t('sys.siteConfigEditor.copyFailed'));
  }
}
</script>

<template>
  <div class="site-config-editor w-full space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <Alert
        class="min-w-0 flex-1"
        :message="$t('sys.siteConfigEditor.tip')"
        show-icon
        type="info"
      />
      <div class="flex gap-2">
        <Button size="small" @click="showJsonModal = true">
          {{ $t('sys.siteConfigEditor.viewJson') }}
        </Button>
        <Button size="small" @click="copyJson">
          {{ $t('sys.siteConfigEditor.copyJson') }}
        </Button>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-2 text-sm font-medium">
        {{ $t('sys.siteConfigEditor.basicTitle') }}
      </div>
      <div class="grid gap-3 md:grid-cols-2">
        <div>
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.title') }}
          </div>
          <Input
            v-model:value="model.title"
            allow-clear
            :placeholder="$t('sys.siteConfigEditor.titlePlaceholder')"
          />
        </div>
        <div>
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.loginTitle') }}
          </div>
          <Input
            v-model:value="model.loginTitle"
            allow-clear
            :placeholder="$t('sys.siteConfigEditor.loginTitlePlaceholder')"
          />
        </div>
        <div class="md:col-span-2">
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.loginDesc') }}
          </div>
          <Input
            v-model:value="model.loginDesc"
            allow-clear
            :placeholder="$t('sys.siteConfigEditor.loginDescPlaceholder')"
          />
        </div>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-2 text-sm font-medium">
        {{ $t('sys.siteConfigEditor.imageTitle') }}
      </div>
      <div class="space-y-4">
        <div
          v-for="field in IMAGE_FIELDS"
          :key="field"
          class="rounded border border-dashed border-border p-3"
        >
          <div class="mb-2 flex flex-wrap items-center gap-2">
            <span class="text-sm font-medium">
              {{ $t(`sys.siteConfigEditor.${field}`) }}
            </span>
            <RadioGroup
              v-model:value="imageModes[field]"
              button-style="solid"
              size="small"
            >
              <RadioButton value="upload">
                {{ $t('sys.siteConfigEditor.modeUpload') }}
              </RadioButton>
              <RadioButton value="url">
                {{ $t('sys.siteConfigEditor.modeUrl') }}
              </RadioButton>
            </RadioGroup>
          </div>

          <div v-if="imageModes[field] === 'upload'">
            <div class="flex flex-wrap items-center gap-2">
              <Upload
                accept="image/*"
                :custom-request="(options: any) => handleUpload(field, options)"
                :disabled="uploading[field]"
                :show-upload-list="false"
              >
                <Button :loading="uploading[field]" size="small">
                  {{ $t('sys.siteConfigEditor.upload') }}
                </Button>
              </Upload>
              <span class="text-xs text-muted-foreground">
                {{ $t('sys.siteConfigEditor.uploadTip') }}
              </span>
            </div>
            <div
              v-if="model[field]"
              class="mt-1 break-all text-xs text-muted-foreground"
            >
              {{ model[field] }}
            </div>
          </div>
          <div v-else>
            <Input
              v-model:value="model[field]"
              allow-clear
              :placeholder="$t(`sys.siteConfigEditor.${field}Placeholder`)"
              @update:value="resetPreviewState(field)"
            />
          </div>

          <div class="mt-2 flex items-start gap-3">
            <div
              v-if="model[field]"
              class="site-config-preview-wrap rounded border border-border bg-muted p-1"
            >
              <img
                class="site-config-preview"
                :src="previewSrc(field)"
                :alt="field"
                @error="previewErrors[field] = true"
                @load="previewErrors[field] = false"
              />
            </div>
            <div v-else class="text-xs text-muted-foreground">
              {{ $t('sys.siteConfigEditor.previewEmpty') }}
            </div>
            <div
              v-if="previewErrors[field]"
              class="max-w-80 text-xs text-[#d48806]"
            >
              {{ $t('sys.siteConfigEditor.previewFailed') }}
            </div>
            <div
              v-if="uploadErrorMessages[field]"
              class="max-w-80 text-xs text-[#ff4d4f]"
            >
              {{ uploadErrorMessages[field] }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-2 flex items-center gap-2">
        <span class="text-sm font-medium">
          {{ $t('sys.siteConfigEditor.copyrightTitle') }}
        </span>
        <Switch
          :checked="model.copyright.enable ?? true"
          size="small"
          @update:checked="(val) => (model.copyright.enable = val === true)"
        />
        <span class="text-xs text-muted-foreground">
          {{ $t('sys.siteConfigEditor.copyrightEnable') }}
        </span>
      </div>
      <div class="grid gap-3 md:grid-cols-2">
        <div>
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.companyName') }}
          </div>
          <Input v-model:value="model.copyright.companyName" allow-clear />
        </div>
        <div>
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.companySiteLink') }}
          </div>
          <Input
            v-model:value="model.copyright.companySiteLink"
            allow-clear
            placeholder="https://"
          />
        </div>
        <div>
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.date') }}
          </div>
          <Input v-model:value="model.copyright.date" allow-clear />
        </div>
        <div>
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.icp') }}
          </div>
          <Input v-model:value="model.copyright.icp" allow-clear />
        </div>
        <div class="md:col-span-2">
          <div class="mb-1 text-xs text-muted-foreground">
            {{ $t('sys.siteConfigEditor.icpLink') }}
          </div>
          <Input
            v-model:value="model.copyright.icpLink"
            allow-clear
            placeholder="https://"
          />
        </div>
      </div>
    </div>

    <Modal
      v-model:open="showJsonModal"
      :footer="null"
      :title="$t('sys.siteConfigEditor.viewJson')"
    >
      <pre class="site-config-json-pre">{{ prettyJson }}</pre>
      <div class="mt-3 flex justify-end">
        <Button size="small" @click="copyJson">
          {{ $t('sys.siteConfigEditor.copyJson') }}
        </Button>
      </div>
    </Modal>
  </div>
</template>

<style lang="less" scoped>
.site-config-editor {
  width: 100%;
}

.site-config-preview-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 96px;
  height: 48px;
  overflow: hidden;
}

.site-config-preview {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.site-config-json-pre {
  max-height: 60vh;
  padding: 0.75rem;
  overflow: auto;
  font-size: 0.75rem;
  color: hsl(var(--foreground));
  white-space: pre-wrap;
  word-break: break-all;
  background: hsl(var(--muted));
  border-radius: 0.25rem;
}
</style>
