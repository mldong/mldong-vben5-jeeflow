<script lang="ts" setup>
import { computed, markRaw, nextTick, ref, watch } from 'vue';

import { useVbenDrawer, useVbenForm } from '@vben/common-ui';
import { $t } from '@vben/locales';

import {
  Alert,
  Button,
  message,
  RadioButton,
  RadioGroup,
  TabPane,
  Tabs,
} from 'ant-design-vue';

import DynamicSchemaForm from '#/components/dynamic-schema-form/dynamic-schema-form.vue';
import { SchemaTable } from '#/components/schema-table';
import { schemaToFormOptions } from '#/store/schema';

const record = ref<any>({});
const scene = ref<'add' | 'edit'>('add');
const device = ref<'desktop' | 'mobile'>('desktop');
const activeTab = ref('form');
const formValues = ref<null | Record<string, any>>(null);
const validateResult = ref<null | { count: number; valid: boolean }>(null);

const [Drawer, DrawerApi] = useVbenDrawer({
  footer: false,
  async onOpenChange(isOpen) {
    record.value = isOpen ? DrawerApi.getData()?.record : {};
    formValues.value = null;
    validateResult.value = null;
    if (isOpen) {
      await nextTick();
      const defaults = Object.fromEntries(
        (formOptions.value.schema || [])
          .filter((field: any) => field.defaultValue !== undefined)
          .map((field: any) => [field.fieldName, field.defaultValue]),
      );
      await formObj.api.resetForm({ values: defaults }, { force: true });
    }
  },
});
defineExpose(DrawerApi);

// 手机预览：设计器画布按视口断点排版，这里直接改成单列纵向，模拟窄屏效果
const toMobile = (options: any) => ({
  ...options,
  layout: 'vertical',
  wrapperClass: 'grid-cols-1',
  commonConfig: {
    ...options.commonConfig,
    formItemClass: 'col-span-1 pb-3 pt-0',
  },
  schema: (options.schema || []).map((item: any) => ({
    ...item,
    formItemClass: 'col-span-1',
  })),
});

const formOptions = computed(() => {
  const options: any = schemaToFormOptions(record.value || {}, scene.value);
  return device.value === 'mobile' ? toMobile(options) : options;
});

const [Form, formApi] = useVbenForm({ showDefaultActions: false });
const formObj = { api: formApi, form: markRaw(Form) };
watch(formOptions, (options) => formApi.setState(options), { immediate: true });

const resetPreviewState = () => {
  formValues.value = null;
  validateResult.value = null;
};

const handleValidate = async () => {
  const result = await formObj.api.validate();
  const count = Object.keys(result?.errors ?? {}).length;
  validateResult.value = { count, valid: result.valid };
  if (result.valid) message.success($t('dev.designer.validatePassed'));
};

const handleShowValues = async () => {
  formValues.value = await formObj.api.getValues();
};

const handleReset = async () => {
  await formObj.api.resetForm();
  resetPreviewState();
};

const detailData = computed(() => formValues.value || {});
</script>
<template>
  <div>
    <Drawer class="w-[70%]" :title="$t('dev.designer.previewForm')">
      <Tabs v-model:active-key="activeTab">
        <TabPane key="form" :tab="$t('dev.designer.tabForm')">
          <div class="m-preview-toolbar">
            <RadioGroup
              v-model:value="scene"
              button-style="solid"
              size="small"
              @change="resetPreviewState"
            >
              <RadioButton value="add">
                {{ $t('dev.designer.sceneAdd') }}
              </RadioButton>
              <RadioButton value="edit">
                {{ $t('dev.designer.sceneEdit') }}
              </RadioButton>
            </RadioGroup>
            <RadioGroup v-model:value="device" size="small">
              <RadioButton value="desktop">
                {{ $t('dev.designer.deviceDesktop') }}
              </RadioButton>
              <RadioButton value="mobile">
                {{ $t('dev.designer.deviceMobile') }}
              </RadioButton>
            </RadioGroup>
            <div class="flex-1"></div>
            <Button size="small" @click="handleReset">
              {{ $t('dev.designer.resetForm') }}
            </Button>
            <Button size="small" @click="handleShowValues">
              {{ $t('dev.designer.formValues') }}
            </Button>
            <Button size="small" type="primary" @click="handleValidate">
              {{ $t('dev.designer.validateForm') }}
            </Button>
          </div>
          <Alert
            v-if="validateResult && !validateResult.valid"
            class="mb-3"
            type="error"
            show-icon
            :message="
              $t('dev.designer.validateFailed', { count: validateResult.count })
            "
          />
          <div
            class="m-preview-canvas"
            :class="{ 'is-mobile': device === 'mobile' }"
          >
            <component :is="formObj.form" />
          </div>
          <div v-if="formValues" class="m-preview-values">
            <div class="m-preview-values-title">
              {{ $t('dev.designer.formValues') }}
            </div>
            <pre>{{ JSON.stringify(formValues, null, 2) }}</pre>
          </div>
        </TabPane>
        <TabPane key="detail" :tab="$t('common.detail')">
          <div class="mb-3 text-xs text-gray-500">
            {{ $t('dev.designer.detailPreviewTip') }}
          </div>
          <DynamicSchemaForm
            v-if="activeTab === 'detail'"
            :schema-data="record"
            :data="detailData"
            :view="true"
          />
        </TabPane>
        <TabPane key="table" :tab="$t('dev.designer.tabTable')">
          <SchemaTable
            v-if="record && Object.keys(record).length > 0"
            :schema-data="record"
          />
          <div
            v-else
            class="flex h-48 items-center justify-center text-gray-400"
          >
            {{ $t('dev.designer.noTableData') }}
          </div>
        </TabPane>
        <TabPane key="form-schema" :tab="$t('dev.designer.tabFormSchema')">
          <pre>{{ schemaToFormOptions(record) }}</pre>
        </TabPane>
        <TabPane key="schema" :tab="$t('dev.designer.tabRawSchema')">
          <pre>{{ record }}</pre>
        </TabPane>
      </Tabs>
    </Drawer>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';

.m-preview-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}

.m-preview-canvas {
  transition: width 0.2s ease;

  &.is-mobile {
    width: 390px;
    max-width: 100%;
    padding: 16px 12px;
    margin: 0 auto;
    border: 1px solid hsl(var(--border));
    border-radius: 16px;
    box-shadow: 0 4px 16px rgb(0 0 0 / 8%);
  }
}

.m-preview-values {
  margin-top: 12px;

  .m-preview-values-title {
    margin-bottom: 4px;
    font-weight: 500;
  }

  pre {
    max-height: 320px;
    padding: 8px 12px;
    overflow: auto;
    font-size: 12px;
    background: hsl(var(--accent));
    border-radius: 4px;
  }
}
</style>
