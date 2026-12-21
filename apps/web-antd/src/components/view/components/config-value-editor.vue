<script lang="ts" setup>
import { computed } from 'vue';

import { $t } from '#/locales';
import { getConfigValueKind } from '#/views/sys/config/config-value-registry';

const props = withDefaults(
  defineProps<{
    code?: string;
    value?: any;
  }>(),
  {
    code: '',
    value: '',
  },
);

const kind = computed(() => getConfigValueKind(props.code));

const isEmpty = computed(
  () => props.value === undefined || props.value === null || props.value === '',
);

const rawText = computed(() => {
  if (isEmpty.value) {
    return '';
  }
  if (typeof props.value === 'string') {
    return props.value;
  }
  if (typeof props.value === 'object') {
    try {
      return JSON.stringify(props.value, null, 2);
    } catch {
      return String(props.value);
    }
  }
  return String(props.value);
});

const structuredText = computed(() => {
  if (
    kind.value !== 'sso' &&
    kind.value !== 'json' &&
    kind.value !== 'pwd' &&
    kind.value !== 'homePath' &&
    kind.value !== 'site'
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(rawText.value);
    return JSON.stringify(parsed, null, 2);
  } catch {
    return rawText.value;
  }
});

const simpleText = computed(() => {
  if (isEmpty.value) {
    return $t('sys.configValue.empty');
  }
  if (kind.value === 'boolean') {
    return rawText.value === 'true'
      ? $t('sys.configValue.yes')
      : $t('sys.configValue.no');
  }
  return rawText.value;
});
</script>

<template>
  <div
    v-if="
      kind === 'sso' ||
      kind === 'json' ||
      kind === 'pwd' ||
      kind === 'homePath' ||
      kind === 'site'
    "
    class="w-full"
  >
    <pre v-if="!isEmpty" class="sso-value-pre">{{ structuredText }}</pre>
    <span v-else>{{ $t('sys.configValue.empty') }}</span>
  </div>
  <div v-else class="whitespace-pre-wrap break-all">
    {{ simpleText }}
  </div>
</template>

<style lang="less" scoped>
.sso-value-pre {
  max-height: 360px;
  padding: 0.75rem;
  overflow: auto;
  font-size: 0.75rem;
  line-height: 1.25rem;
  white-space: pre-wrap;
  word-break: break-all;
  color: hsl(var(--foreground));
  background: hsl(var(--muted));
  border-radius: 0.25rem;
}
</style>
