<script setup lang="ts">
import { ref } from 'vue';

import { Button, Input, Popover } from 'ant-design-vue';

const props = defineProps<{ placeholder?: string; value?: string }>();
const emit = defineEmits<{ (e: 'update:value', v: string): void }>();

const open = ref(false);

const PRESETS = [
  '#1890ff',
  '#0958d9',
  '#13c2c2',
  '#52c41a',
  '#7cb305',
  '#faad14',
  '#fa8c16',
  '#f5222d',
  '#eb2f96',
  '#722ed1',
];

const onNativeInput = (e: Event) => {
  emit('update:value', (e.target as HTMLInputElement).value);
};
const onHexInput = (v: string) => {
  emit('update:value', v);
};
const pick = (c: string) => {
  emit('update:value', c);
  open.value = false;
};
</script>

<template>
  <div class="flex items-center gap-2">
    <Popover v-model:open="open" trigger="click" placement="bottom">
      <template #content>
        <div class="w-56">
          <div class="mb-2 flex flex-wrap gap-1">
            <button
              v-for="c in PRESETS"
              :key="c"
              type="button"
              class="h-5 w-5 cursor-pointer rounded border"
              :style="{ background: c }"
              @click="pick(c)"
            ></button>
          </div>
          <label class="flex items-center gap-2 text-xs">
            自定义
            <input
              type="color"
              :value="props.value || '#1890ff'"
              @input="onNativeInput"
            />
          </label>
        </div>
      </template>
      <Button class="!px-2">
        <span
          class="inline-block h-4 w-4 rounded border"
          :style="{ background: props.value || 'transparent' }"
        ></span>
      </Button>
    </Popover>
    <Input
      :value="props.value"
      :placeholder="props.placeholder"
      :allow-clear="true"
      style="max-width: 140px"
      @update:value="onHexInput"
    />
  </div>
</template>
