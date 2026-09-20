<script setup lang="ts">
import { ref, watch } from 'vue';

import { Button, Form, Input } from 'ant-design-vue';

import { Icon } from '#/components/icon';
import { $t } from '#/locales';

// 内部结构
interface Item {
  k: string;
  v: string;
}

// v-model 绑定的是一个对象
const props = defineProps<{
  value?: Record<string, any>;
}>();

const emit = defineEmits<{
  'update:value': [val: Record<string, any>];
}>();

// 内部列表
const list = ref<Item[]>([]);

// 外部对象 → 内部列表
watch(
  () => props.value,
  (val) => {
    list.value =
      val && typeof val === 'object'
        ? Object.entries(val).map(([k, v]) => ({
            k,
            v: v?.toString() || '',
          }))
        : [];
  },
  { immediate: true, deep: true },
);

// 内部 → 输出对象
const emitUpdate = () => {
  const result: Record<string, any> = {};
  list.value.forEach((item) => {
    if (item.k.trim()) {
      result[item.k.trim()] = item.v;
    }
  });
  emit('update:value', result);
};

const addItem = () => {
  list.value.push({ k: '', v: '' });
};

const removeItem = (index: number) => {
  list.value.splice(index, 1);
  emitUpdate();
};
</script>

<template>
  <div class="object-key-value-editor">
    <div class="mb-2 flex text-sm font-semibold text-gray-600">
      <div class="flex-1">{{ $t('component.keyValueEditor.key') }}</div>
      <div class="ml-2 flex-1">{{ $t('component.keyValueEditor.value') }}</div>
      <div class="w-10"></div>
    </div>

    <div class="space-y-2">
      <div v-for="(item, index) in list" :key="index" class="flex items-center">
        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.k"
            :placeholder="$t('component.keyValueEditor.key')"
            @change="emitUpdate"
          />
        </Form.Item>

        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.v"
            :placeholder="$t('component.keyValueEditor.value')"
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

    <Button type="dashed" block @click="addItem" class="mt-3">
      <Icon icon="ant-design:plus-outlined" />
      {{ $t('component.keyValueEditor.addField') }}
    </Button>
  </div>
</template>

<style scoped>
.object-key-value-editor {
  width: 100%;
}
</style>
