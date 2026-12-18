<script lang="ts" setup>
import type { PwdConfigModel } from '#/views/sys/config/pwd-config';

import { computed, reactive, ref, watch } from 'vue';

import { useClipboard } from '@vueuse/core';
import {
  Alert,
  Button,
  InputNumber,
  message,
  Modal,
  Switch,
} from 'ant-design-vue';

import { $t } from '#/locales';
import {
  createDefaultPwdConfig,
  parsePwdConfigModel,
  serializePwdConfigModel,
} from '#/views/sys/config/pwd-config';

import ApiSelect from './api-select.vue';
import UserSelect from './user-select/index';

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

const defaults = createDefaultPwdConfig();
const model = reactive<PwdConfigModel>(createDefaultPwdConfig());
const showJsonModal = ref(false);

let lastSerialized = '';
let initialized = false;

const { copy } = useClipboard({ legacy: true });

function emitSerialized() {
  const serialized = serializePwdConfigModel(model);
  if (serialized === lastSerialized) {
    return;
  }
  lastSerialized = serialized;
  emit('update:value', serialized);
}

function applyIncoming(raw?: string) {
  const incoming = typeof raw === 'string' ? raw : '';
  if (initialized && incoming === lastSerialized) {
    return;
  }
  initialized = true;
  const parsed = parsePwdConfigModel(incoming);
  model.strengthEnabled = parsed.strengthEnabled;
  model.minLength = parsed.minLength;
  model.requiredClasses = parsed.requiredClasses;
  model.maxRepeat = parsed.maxRepeat;
  model.forbidUsername = parsed.forbidUsername;
  model.maxAgeDays = parsed.maxAgeDays;
  model.warnDays = parsed.warnDays;
  model.historyCount = parsed.historyCount;
  model.failLimit = parsed.failLimit;
  model.lockMinutes = parsed.lockMinutes;
  model.loginPwdEnabled = parsed.loginPwdEnabled;
  model.loginPwdExemptAccounts = parsed.loginPwdExemptAccounts;
  model.loginPwdExemptRoles = parsed.loginPwdExemptRoles;
  lastSerialized = incoming;
}

watch(
  () => props.value,
  (value) => {
    applyIncoming(value);
  },
  { immediate: true },
);

watch(
  model,
  () => {
    emitSerialized();
  },
  { deep: true },
);

type NumberField =
  | 'failLimit'
  | 'historyCount'
  | 'lockMinutes'
  | 'maxAgeDays'
  | 'maxRepeat'
  | 'minLength'
  | 'requiredClasses'
  | 'warnDays';

function handleNumber(key: NumberField, value: any, min: number, max?: number) {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    model[key] = defaults[key];
    return;
  }
  let next = Math.trunc(num);
  if (next < min) {
    next = min;
  }
  if (max !== undefined && next > max) {
    next = max;
  }
  model[key] = next;
}

function handleAccounts(value: any) {
  model.loginPwdExemptAccounts = Array.isArray(value)
    ? value.map(String).filter(Boolean)
    : [];
}

function handleRoles(value: any) {
  model.loginPwdExemptRoles = Array.isArray(value)
    ? value.map(String).filter(Boolean)
    : [];
}

const prettyJson = computed(() => {
  try {
    return JSON.stringify(JSON.parse(serializePwdConfigModel(model)), null, 2);
  } catch {
    return serializePwdConfigModel(model);
  }
});

async function copyJson() {
  try {
    await copy(prettyJson.value);
    message.success($t('sys.pwdEditor.copySuccess'));
  } catch {
    message.error($t('sys.pwdEditor.copyFailed'));
  }
}
</script>

<template>
  <div class="pwd-config-editor w-full space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <Alert
        class="min-w-0 flex-1"
        :message="$t('sys.pwdEditor.enableTip')"
        show-icon
        type="warning"
      />
      <div class="flex gap-2">
        <Button size="small" @click="showJsonModal = true">
          {{ $t('sys.pwdEditor.viewJson') }}
        </Button>
        <Button size="small" @click="copyJson">
          {{ $t('sys.pwdEditor.copyJson') }}
        </Button>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-3 text-sm font-medium">
        {{ $t('sys.pwdEditor.strengthTitle') }}
      </div>
      <div
        class="mb-3 flex items-center justify-between rounded bg-muted px-3 py-2"
      >
        <div>
          <div class="text-sm">{{ $t('sys.pwdEditor.strengthEnabled') }}</div>
          <div class="text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.strengthEnabledTip') }}
          </div>
        </div>
        <Switch v-model:checked="model.strengthEnabled" />
      </div>
      <div class="grid gap-3 md:grid-cols-3">
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.minLength') }}</div>
          <InputNumber
            :min="1"
            :max="128"
            :precision="0"
            :value="model.minLength"
            class="w-full"
            @update:value="(val: any) => handleNumber('minLength', val, 1, 128)"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.minLengthTip') }}
          </div>
        </div>
        <div>
          <div class="mb-1 text-sm">
            {{ $t('sys.pwdEditor.requiredClasses') }}
          </div>
          <InputNumber
            :min="0"
            :max="4"
            :precision="0"
            :value="model.requiredClasses"
            class="w-full"
            @update:value="
              (val: any) => handleNumber('requiredClasses', val, 0, 4)
            "
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.requiredClassesTip') }}
          </div>
        </div>
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.maxRepeat') }}</div>
          <InputNumber
            :min="0"
            :precision="0"
            :value="model.maxRepeat"
            class="w-full"
            @update:value="(val: any) => handleNumber('maxRepeat', val, 0)"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.maxRepeatTip') }}
          </div>
        </div>
      </div>
      <div
        class="mt-3 flex items-center justify-between rounded bg-muted px-3 py-2"
      >
        <span class="text-sm">{{ $t('sys.pwdEditor.forbidUsername') }}</span>
        <Switch v-model:checked="model.forbidUsername" />
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-3 text-sm font-medium">
        {{ $t('sys.pwdEditor.ageTitle') }}
      </div>
      <div class="grid gap-3 md:grid-cols-2">
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.maxAgeDays') }}</div>
          <InputNumber
            :min="0"
            :precision="0"
            :value="model.maxAgeDays"
            class="w-full"
            @update:value="(val: any) => handleNumber('maxAgeDays', val, 0)"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.maxAgeDaysTip') }}
          </div>
        </div>
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.warnDays') }}</div>
          <InputNumber
            :min="0"
            :precision="0"
            :value="model.warnDays"
            class="w-full"
            @update:value="(val: any) => handleNumber('warnDays', val, 0)"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.warnDaysTip') }}
          </div>
        </div>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-3 text-sm font-medium">
        {{ $t('sys.pwdEditor.historyTitle') }}
      </div>
      <div class="max-w-xs">
        <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.historyCount') }}</div>
        <InputNumber
          :min="0"
          :precision="0"
          :value="model.historyCount"
          class="w-full"
          @update:value="(val: any) => handleNumber('historyCount', val, 0)"
        />
        <div class="mt-1 text-xs text-muted-foreground">
          {{ $t('sys.pwdEditor.historyCountTip') }}
        </div>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-3 text-sm font-medium">
        {{ $t('sys.pwdEditor.lockTitle') }}
      </div>
      <div class="grid gap-3 md:grid-cols-2">
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.failLimit') }}</div>
          <InputNumber
            :min="0"
            :precision="0"
            :value="model.failLimit"
            class="w-full"
            @update:value="(val: any) => handleNumber('failLimit', val, 0)"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.failLimitTip') }}
          </div>
        </div>
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.lockMinutes') }}</div>
          <InputNumber
            :min="1"
            :precision="0"
            :value="model.lockMinutes"
            class="w-full"
            @update:value="(val: any) => handleNumber('lockMinutes', val, 1)"
          />
        </div>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-3 text-sm font-medium">
        {{ $t('sys.pwdEditor.loginTitle') }}
      </div>
      <div
        class="mb-3 flex items-center justify-between rounded bg-muted px-3 py-2"
      >
        <div>
          <div class="text-sm">{{ $t('sys.pwdEditor.loginPwdEnabled') }}</div>
          <div class="text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.loginPwdEnabledTip') }}
          </div>
        </div>
        <Switch v-model:checked="model.loginPwdEnabled" />
      </div>
      <div class="grid gap-3 md:grid-cols-2">
        <div>
          <div class="mb-1 text-sm">
            {{ $t('sys.pwdEditor.exemptAccounts') }}
          </div>
          <UserSelect
            :value="model.loginPwdExemptAccounts"
            :placeholder="$t('sys.pwdEditor.exemptAccountsPlaceholder')"
            class="w-full"
            multiple
            value-field="userName"
            value-mode="field"
            @update:value="handleAccounts"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.exemptAccountsTip') }}
          </div>
        </div>
        <div>
          <div class="mb-1 text-sm">{{ $t('sys.pwdEditor.exemptRoles') }}</div>
          <ApiSelect
            :value="model.loginPwdExemptRoles"
            :params="{ valueKey: 'code' }"
            :placeholder="$t('sys.pwdEditor.exemptRolesPlaceholder')"
            allow-clear
            api="/sys/role/select"
            class="w-full"
            mode="multiple"
            @update:value="handleRoles"
          />
          <div class="mt-1 text-xs text-muted-foreground">
            {{ $t('sys.pwdEditor.exemptRolesTip') }}
          </div>
        </div>
      </div>
    </div>

    <Modal
      v-model:open="showJsonModal"
      :title="$t('sys.pwdEditor.viewJson')"
      :footer="null"
    >
      <pre class="pwd-json-pre">{{ prettyJson }}</pre>
      <div class="mt-3 flex justify-end">
        <Button size="small" @click="copyJson">
          {{ $t('sys.pwdEditor.copyJson') }}
        </Button>
      </div>
    </Modal>
  </div>
</template>

<style lang="less" scoped>
.pwd-config-editor {
  width: 100%;
}

.pwd-json-pre {
  max-height: 60vh;
  padding: 0.75rem;
  overflow: auto;
  font-size: 0.75rem;
  color: hsl(var(--foreground));
  white-space: pre-wrap;
  word-break: break-all;
  background: hsl(var(--muted));
  border-radius: 0.25rem;
}
</style>
