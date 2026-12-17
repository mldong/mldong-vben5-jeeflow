<script lang="ts" setup>
import { computed } from 'vue';

import { Button, Textarea } from 'ant-design-vue';

import { $t } from '#/locales';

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

const rawValue = computed(() =>
  props.value === undefined || props.value === null ? '' : String(props.value),
);

const trimmed = computed(() => rawValue.value.trim());

const parseResult = computed<{ error: string; valid: boolean }>(() => {
  if (!trimmed.value) {
    return { error: '', valid: false };
  }
  try {
    JSON.parse(trimmed.value);
    return { error: '', valid: true };
  } catch (error: any) {
    return {
      error: $t('sys.configJsonEditor.jsonInvalid', {
        message: error?.message || '',
      }),
      valid: false,
    };
  }
});

function handleFormat() {
  if (!parseResult.value.valid) {
    return;
  }
  const parsed = JSON.parse(trimmed.value);
  emit('update:value', JSON.stringify(parsed, null, 2));
}
</script>

<template>
  <div class="w-full">
    <Textarea
      :value="rawValue"
      :rows="6"
      class="font-mono"
      :placeholder="$t('sys.configJsonEditor.placeholder')"
      allow-clear
      @update:value="(val: any) => emit('update:value', val ?? '')"
    />
    <div class="mt-2 flex items-center justify-between gap-2">
      <div class="min-h-5 text-xs">
        <span v-if="!trimmed" class="text-muted-foreground">
          {{ $t('sys.configJsonEditor.emptyHint') }}
        </span>
        <span
          v-else-if="!parseResult.valid"
          class="text-red-500 dark:text-red-400"
        >
          {{ parseResult.error }}
        </span>
        <span v-else class="text-green-600 dark:text-green-400">
          {{ $t('sys.configJsonEditor.validHint') }}
        </span>
      </div>
      <Button size="small" :disabled="!parseResult.valid" @click="handleFormat">
        {{ $t('sys.configJsonEditor.format') }}
      </Button>
    </div>
  </div>
</template>
