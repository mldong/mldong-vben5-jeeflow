<script lang="ts" setup>
import { computed, onActivated, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

import { Page } from '@vben/common-ui';

import {
  Alert,
  Button,
  Card,
  message,
  Result,
  Spin,
  Tag,
} from 'ant-design-vue';

import { sysConfigSingleDetail, sysConfigSingleUpdate } from '#/api/sys/config';
import ConfigValueEditor from '#/components/form/components/config-value-editor.vue';
import { $t } from '#/locales';
import { reloadSiteConfig } from '#/store/site';

import { configCodeFromRoutePath } from './config-single';
import { validateConfigValue } from './config-value-registry';
import { SITE_CONFIG_CODE } from './site-config';

const route = useRoute();
const configCode = computed(() =>
  configCodeFromRoutePath(String(route.path ?? '')),
);
const invalidPath = computed(() => !configCode.value);

const loading = ref(false);
const saving = ref(false);
const loadError = ref('');
const record = ref<any>(null);
const content = ref('');
const originalContent = ref('');
const dirty = computed(() => content.value !== originalContent.value);

let loadSeq = 0;

function resolveErrorMessage(error: any, fallback: string): string {
  return String(
    error?.data?.msg ||
      error?.response?.data?.msg ||
      error?.message ||
      fallback,
  );
}

async function loadDetail() {
  const code = configCode.value;
  if (!code) {
    record.value = null;
    loadError.value = '';
    return;
  }
  const seq = ++loadSeq;
  loading.value = true;
  loadError.value = '';
  try {
    const data = await sysConfigSingleDetail({ code });
    if (seq !== loadSeq) return;
    record.value = data ?? null;
    content.value = data?.content ?? '';
    originalContent.value = content.value;
  } catch (error: any) {
    if (seq !== loadSeq) return;
    record.value = null;
    loadError.value = resolveErrorMessage(
      error,
      $t('sys.configSingle.loadFailed'),
    );
  } finally {
    if (seq === loadSeq) {
      loading.value = false;
    }
  }
}

function handleReset() {
  content.value = originalContent.value;
}

async function handleSave() {
  const code = configCode.value;
  if (!code || !record.value) return;
  const validateError = validateConfigValue(code, content.value);
  if (validateError) {
    message.error(validateError);
    return;
  }
  saving.value = true;
  try {
    await sysConfigSingleUpdate({ code, content: content.value });
    message.success($t('common.saveSuccess'));
    if (code === SITE_CONFIG_CODE) {
      await reloadSiteConfig();
    }
    await loadDetail();
  } catch {
    // 错误提示由 requestClient 统一弹出，保留当前编辑内容
  } finally {
    saving.value = false;
  }
}

watch(
  configCode,
  () => {
    if (invalidPath.value) {
      loadSeq++;
      loading.value = false;
      record.value = null;
      loadError.value = '';
      content.value = '';
      originalContent.value = '';
      return;
    }
    void loadDetail();
  },
  { immediate: true },
);

let activatedOnce = false;
onActivated(() => {
  if (activatedOnce && configCode.value) {
    void loadDetail();
  }
  activatedOnce = true;
});
</script>

<template>
  <Page auto-content-height>
    <div class="config-single-page">
      <Card v-if="invalidPath" class="config-single-card" :bordered="false">
        <Result
          status="warning"
          :title="$t('sys.configSingle.invalidPathTitle')"
          :sub-title="$t('sys.configSingle.invalidPathHint')"
        />
      </Card>
      <Card v-else class="config-single-card" :bordered="false">
        <template #title>
          <div class="flex flex-wrap items-center gap-2">
            <span>
              {{ record?.name || $t('sys.configSingle.title') }}
            </span>
            <Tag v-if="configCode">{{ configCode }}</Tag>
          </div>
        </template>
        <Spin :spinning="loading">
          <Alert v-if="loadError" show-icon type="error" :message="loadError">
            <template #description>
              <div class="flex flex-wrap items-center gap-2">
                <span>{{ $t('sys.configSingle.loadErrorHint') }}</span>
                <Button size="small" @click="loadDetail">
                  {{ $t('sys.configSingle.retry') }}
                </Button>
              </div>
            </template>
          </Alert>
          <template v-else-if="record">
            <div v-if="record.remark" class="config-single-remark">
              {{ record.remark }}
            </div>
            <div class="config-single-field">
              <div class="config-single-label">
                {{ $t('sys.config.content') }}
              </div>
              <ConfigValueEditor
                v-model:value="content"
                :code="configCode || ''"
              />
            </div>
            <div class="config-single-actions">
              <Button :disabled="!dirty || saving" @click="handleReset">
                {{ $t('sys.configSingle.reset') }}
              </Button>
              <Button
                type="primary"
                :loading="saving"
                :disabled="loading"
                @click="handleSave"
              >
                {{ $t('sys.configSingle.save') }}
              </Button>
            </div>
          </template>
          <div v-else-if="!loading" class="config-single-empty">
            {{ $t('sys.configSingle.loadFailed') }}
          </div>
        </Spin>
      </Card>
    </div>
  </Page>
</template>

<style scoped lang="less">
.config-single-page {
  display: flex;
  justify-content: center;
  padding: 16px;
}

.config-single-card {
  width: 100%;
  max-width: 960px;
}

.config-single-remark {
  margin-bottom: 16px;
  color: hsl(var(--muted-foreground));
}

.config-single-field {
  margin-bottom: 16px;
}

.config-single-label {
  margin-bottom: 8px;
  font-weight: 500;
}

.config-single-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.config-single-empty {
  padding: 24px 0;
  color: hsl(var(--muted-foreground));
  text-align: center;
}
</style>
