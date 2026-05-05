<script setup lang="ts">
import { ref, watch } from 'vue';

import { Button, Form, Input } from 'ant-design-vue';

import { Icon } from '#/components/icon';

// 类型定义
export interface KeyValueItem {
  key: string;
  value: string;
}

// 接收 v-model
const props = defineProps<{
  value?: KeyValueItem[];
}>();

const emit = defineEmits<{
  'update:value': [val: KeyValueItem[]];
}>();

// 本地数据
const list = ref<KeyValueItem[]>([]);

// 同步外部 value
watch(
  () => props.value,
  (val) => {
    if (Array.isArray(val)) {
      list.value = val.map((item) => ({ ...item }));
    }
  },
  { immediate: true, deep: true },
);

// 新增一行
const addItem = () => {
  list.value.push({ key: '', value: '' });
};

// 删除一行
const removeItem = (index: number) => {
  list.value.splice(index, 1);
  emitUpdate();
};

// 触发更新
const emitUpdate = () => {
  emit('update:value', [...list.value]);
};
</script>

<template>
  <div class="key-value-editor">
    <!-- 标题行 -->
    <div class="mb-2 flex text-sm font-semibold text-gray-600">
      <div class="flex-1">键</div>
      <div class="ml-2 flex-1">值</div>
      <div class="w-10"></div>
    </div>

    <!-- 行列表 -->
    <div class="space-y-2">
      <div v-for="(item, index) in list" :key="index" class="flex items-center">
        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.key"
            placeholder="请输入键"
            @change="emitUpdate"
          />
        </Form.Item>

        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.value"
            placeholder="请输入值"
            @change="emitUpdate"
          />
        </Form.Item>

        <Button
          type="text"
          danger
          @click="removeItem(index)"
          class="w-10 flex-shrink-0"
        >
          <Icon icon="ant-design:delete-outlined" />
        </Button>
      </div>
    </div>

    <!-- 添加按钮 -->
    <Button type="dashed" block @click="addItem" class="mt-3">
      <Icon icon="ant-design:plus-outlined" />
      添加键值对
    </Button>
  </div>
</template>

<style scoped>
.key-value-editor {
  width: 100%;
}
</style>
