<script lang="ts" setup>
import type { ConfigValueKind } from '#/views/sys/config/config-value-registry';

import { computed } from 'vue';

import { InputNumber, Radio, RadioGroup, Textarea } from 'ant-design-vue';

import { $t } from '#/locales';
import { getConfigValueKind } from '#/views/sys/config/config-value-registry';

import ConfigJsonEditor from './config-json-editor.vue';
import HomePathConfigEditor from './home-path-config-editor.vue';
import PwdConfigEditor from './pwd-config-editor.vue';
import SiteConfigEditor from './site-config-editor.vue';
import SsoConfigEditor from './sso-config-editor.vue';

const props = withDefaults(
  defineProps<{
    allowClear?: boolean;
    code?: string;
    placeholder?: string;
    value?: boolean | number | string;
  }>(),
  {
    allowClear: false,
    code: '',
    placeholder: '',
    value: '',
  },
);

const emit = defineEmits<{
  'update:value': [value: string];
}>();

const rawValue = computed(() =>
  props.value === undefined || props.value === null ? '' : String(props.value),
);

const kind = computed<ConfigValueKind | undefined>(() =>
  getConfigValueKind(props.code),
);

const booleanValue = computed(() => rawValue.value);
const booleanInvalid = computed(() => {
  const value = rawValue.value;
  return value !== '' && value !== 'true' && value !== 'false';
});

const numberValue = computed<number | undefined>(() => {
  const value = rawValue.value.trim();
  if (!value) {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
});
const numberInvalid = computed(
  () => rawValue.value.trim() !== '' && numberValue.value === undefined,
);

function updateValue(value: any) {
  emit(
    'update:value',
    value === undefined || value === null ? '' : String(value),
  );
}
</script>

<template>
  <div class="w-full">
    <template v-if="kind === 'sso'">
      <SsoConfigEditor :value="rawValue" @update:value="updateValue" />
    </template>
    <template v-else-if="kind === 'pwd'">
      <PwdConfigEditor :value="rawValue" @update:value="updateValue" />
    </template>
    <template v-else-if="kind === 'homePath'">
      <HomePathConfigEditor :value="rawValue" @update:value="updateValue" />
    </template>
    <template v-else-if="kind === 'site'">
      <SiteConfigEditor :value="rawValue" @update:value="updateValue" />
    </template>
    <template v-else-if="kind === 'json'">
      <ConfigJsonEditor :value="rawValue" @update:value="updateValue" />
    </template>
    <template v-else-if="kind === 'boolean'">
      <div>
        <RadioGroup
          :value="booleanValue"
          @update:value="(val: any) => updateValue(val)"
        >
          <Radio value="true">{{ $t('sys.configValue.yes') }}</Radio>
          <Radio value="false">{{ $t('sys.configValue.no') }}</Radio>
        </RadioGroup>
        <div v-if="booleanInvalid" class="mt-1 text-xs text-[#d48806]">
          {{ $t('sys.configValue.booleanInvalid') }}
        </div>
      </div>
    </template>
    <template v-else-if="kind === 'number'">
      <div>
        <InputNumber
          :value="numberValue"
          class="w-full"
          @update:value="(val: any) => updateValue(val)"
        />
        <div v-if="numberInvalid" class="mt-1 text-xs text-[#d48806]">
          {{ $t('sys.configValue.numberInvalid') }}
        </div>
      </div>
    </template>
    <template v-else>
      <Textarea
        :value="rawValue"
        :placeholder="placeholder"
        :allow-clear="allowClear"
        @update:value="(val: any) => updateValue(val)"
      />
    </template>
  </div>
</template>
