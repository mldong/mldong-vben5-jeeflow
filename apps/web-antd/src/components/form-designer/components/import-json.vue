<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message, Textarea } from 'ant-design-vue';

import { Icon } from '#/components/icon';

import {
  FIELD_NAME_PATTERN,
  findValidationIssue,
} from '../utils/form-designer-fields';

const emit = defineEmits(['confirm']);

const schemaJson = ref('');

const [Drawer, drawerApi] = useVbenDrawer({
  onOpenChange(isOpen) {
    if (!isOpen) {
      schemaJson.value = '';
    }
  },
  onConfirm() {
    handleConfirm();
  },
});

const handleConfirm = () => {
  const value = schemaJson.value;
  if (!value || typeof value !== 'string' || !value.trim()) {
    message.error($t('dev.designer.schemaJsonRequired'));
    return;
  }

  try {
    const jsonData = JSON.parse(value);

    if (!jsonData.columns || !Array.isArray(jsonData.columns)) {
      message.error($t('dev.designer.schemaMissingColumns'));
      return;
    }

    if (jsonData.columns.length === 0) {
      message.error($t('dev.designer.schemaColumnsEmpty'));
      return;
    }

    for (let i = 0; i < jsonData.columns.length; i++) {
      const col = jsonData.columns[i];
      if (!col.fieldName) {
        message.error(
          $t('dev.designer.fieldMissingFieldName', { index: i + 1 }),
        );
        return;
      }
      if (!col.component) {
        message.error(
          $t('dev.designer.fieldMissingComponent', { field: col.fieldName }),
        );
        return;
      }
      if (!FIELD_NAME_PATTERN.test(String(col.fieldName))) {
        message.error(
          $t('dev.designer.fieldNameInvalid', { field: col.fieldName }),
        );
        return;
      }
    }

    const invalidRule = findValidationIssue(jsonData.columns);
    if (invalidRule) {
      message.error(
        $t(`dev.designer.invalidRule${invalidRule.type}`, {
          field: invalidRule.field,
        }),
      );
      return;
    }
    emit('confirm', jsonData);
    message.success($t('dev.designer.importSuccess'));
    drawerApi.close();
    schemaJson.value = '';
  } catch (error: any) {
    message.error(
      $t('dev.designer.jsonParseFailed', { message: error.message }),
    );
  }
};

const handleOpen = () => {
  drawerApi.open();
};

const handleClose = () => {
  drawerApi.close();
  schemaJson.value = '';
};

defineExpose({
  open: handleOpen,
  close: handleClose,
});
</script>

<template>
  <Drawer
    :title="$t('dev.designer.importSchemaJson')"
    class="w-[50%]"
    body-class="!p-0"
  >
    <div class="flex h-full flex-col p-4">
      <div
        class="mb-4 flex-shrink-0 rounded bg-blue-50 p-3 text-sm text-blue-700"
      >
        <div class="mb-1 flex items-center">
          <Icon icon="ant-design:info-circle-outlined" class="mr-1" />
          <span class="font-medium">{{
            $t('dev.designer.importInstructions')
          }}</span>
        </div>
        <ul class="list-inside list-disc space-y-1">
          <li>
            {{ $t('dev.designer.importTipColumnsPrefix') }}
            <code class="rounded bg-blue-100 px-1"> columns</code>
            {{ $t('dev.designer.importTipColumnsSuffix') }}
          </li>
          <li>
            {{ $t('dev.designer.importTipFieldsPrefix') }}
            <code class="rounded bg-blue-100 px-1">fieldName</code>
            {{ $t('dev.designer.importTipFieldsAnd') }}
            <code class="rounded bg-blue-100 px-1">component</code>
          </li>
          <li>{{ $t('dev.designer.importTipOverwrite') }}</li>
        </ul>
      </div>

      <div class="flex-1 overflow-hidden">
        <Textarea
          v-model:value="schemaJson"
          class="h-full"
          :placeholder="$t('dev.designer.pasteSchemaJson')"
        />
      </div>
    </div>
  </Drawer>
</template>

<style scoped>
:deep(.ant-drawer-body) {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

:deep(textarea.ant-input) {
  height: 100%;
  overflow-y: auto;
  resize: none;
}
</style>
