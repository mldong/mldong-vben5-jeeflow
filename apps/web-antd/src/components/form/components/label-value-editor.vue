<script setup lang="ts">
import { ref, watch } from 'vue';

import { Button, Form, Input } from 'ant-design-vue';

import { Icon } from '#/components/icon';
import { $t } from '#/locales';

const props = defineProps<{
  value?: any[];
}>();

const emit = defineEmits<{
  'update:value': [val: any[]];
}>();

const list = ref<any[]>([]);

// 同步外部数据
watch(
  () => props.value,
  (val) => {
    if (Array.isArray(val) && val.length > 0) {
      list.value = val.map((item) => ({ ...item }));
    }
  },
  { immediate: true },
);

// mount 时初始化空列表
list.value = [];

// 新增选项
const addItem = () => {
  list.value.push({ label: '', value: '' });
  emitUpdate();
};

// 删除选项
const removeItem = (index: number) => {
  list.value.splice(index, 1);
  emitUpdate();
};

// 更新父组件
const emitUpdate = () => {
  emit('update:value', list.value);
};
</script>

<template>
  <div class="w-full">
    <div class="mb-2 flex text-sm font-semibold text-gray-600">
      <div class="flex-1">
        {{ $t('component.labelValueEditor.labelColumn') }}
      </div>
      <div class="ml-2 flex-1">
        {{ $t('component.labelValueEditor.valueColumn') }}
      </div>
      <div class="w-10"></div>
    </div>

    <div class="space-y-2">
      <div v-for="(item, index) in list" :key="index" class="flex items-center">
        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.label"
            :placeholder="
              $t('common.pleaseInput', {
                field: $t('component.labelValueEditor.label'),
              })
            "
            @change="emitUpdate"
          />
        </Form.Item>

        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.value"
            :placeholder="
              $t('common.pleaseInput', {
                field: $t('component.labelValueEditor.value'),
              })
            "
            @change="emitUpdate"
          />
        </Form.Item>

        <Button type="text" danger @click="removeItem(index)" class="w-10">
          <Icon icon="ant-design:delete-outlined" />
        </Button>
      </div>
    </div>

    <Button type="dashed" block @click="addItem" class="mt-3">
      <Icon icon="ant-design:plus-outlined" />
      {{ $t('component.labelValueEditor.addOption') }}
    </Button>
  </div>
</template>

<style scoped></style>
