<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { message, Textarea } from 'ant-design-vue';

import { Icon } from '#/components/icon';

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
    message.error('请输入 Schema JSON 数据');
    return;
  }

  try {
    const jsonData = JSON.parse(value);

    if (!jsonData.columns || !Array.isArray(jsonData.columns)) {
      message.error('Schema 数据格式错误：缺少 columns 数组');
      return;
    }

    if (jsonData.columns.length === 0) {
      message.error('Schema 数据格式错误：columns 不能为空');
      return;
    }

    for (let i = 0; i < jsonData.columns.length; i++) {
      const col = jsonData.columns[i];
      if (!col.fieldName) {
        message.error(`第 ${i + 1} 个字段缺少 fieldName`);
        return;
      }
      if (!col.component) {
        message.error(`字段 "${col.fieldName}" 缺少 component`);
        return;
      }
    }

    emit('confirm', jsonData);
    message.success('导入成功');
    drawerApi.close();
    schemaJson.value = '';
  } catch (error: any) {
    message.error(`JSON 解析失败: ${error.message}`);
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
  <Drawer title="导入 Schema JSON" class="w-[50%]" body-class="!p-0">
    <div class="flex h-full flex-col p-4">
      <div
        class="mb-4 flex-shrink-0 rounded bg-blue-50 p-3 text-sm text-blue-700"
      >
        <div class="mb-1 flex items-center">
          <Icon icon="ant-design:info-circle-outlined" class="mr-1" />
          <span class="font-medium">导入说明</span>
        </div>
        <ul class="list-inside list-disc space-y-1">
          <li>
            支持导入包含
            <code class="rounded bg-blue-100 px-1"> columns</code> 数组的 Schema
            数据
          </li>
          <li>
            每个字段需要包含
            <code class="rounded bg-blue-100 px-1">fieldName</code> 和
            <code class="rounded bg-blue-100 px-1">component</code>
          </li>
          <li>导入后将覆盖当前设计区域的字段</li>
        </ul>
      </div>

      <div class="flex-1 overflow-hidden">
        <Textarea
          v-model:value="schemaJson"
          class="h-full"
          placeholder="请粘贴 Schema JSON 数据"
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
