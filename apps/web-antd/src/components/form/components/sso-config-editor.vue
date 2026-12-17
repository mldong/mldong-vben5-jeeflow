<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';

import { useClipboard } from '@vueuse/core';
import {
  Alert,
  Button,
  Drawer,
  Input,
  InputNumber,
  message,
  Modal,
  Radio,
  RadioGroup,
  Select,
  Switch,
  TabPane,
  Tabs,
} from 'ant-design-vue';

import { getSsoTicketApi } from '#/api/core/auth';
import { $t } from '#/locales';

import ApiSelect from './api-select.vue';
import ApiTreeSelect from './api-tree-select.vue';

interface TrustedSystemItem {
  autoCreate: boolean;
  code: string;
  defaultDeptId: string;
  defaultPostId: string;
  defaultRoleIds: string[];
  entryUrl: string;
  identityField: 'mobilePhone' | 'userName';
}

interface SsoConfigModel {
  systemCode: string;
  ticketTtlSeconds: number;
  trustedSystems: TrustedSystemItem[];
}

type ViewMode = 'issuer' | 'receiver';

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

const viewMode = ref<ViewMode>('issuer');
const showJsonModal = ref(false);
const showHelpDrawer = ref(false);
const testingIndex = ref<null | number>(null);
const testResult = reactive({
  open: false,
  redirect: '/',
  target: '',
  url: '',
});

const model = reactive<SsoConfigModel>({
  systemCode: '',
  ticketTtlSeconds: 60,
  trustedSystems: [],
});

let lastSerialized = '';
let initialized = false;

const { copy } = useClipboard({ legacy: true });

function createEmptyTrustedSystem(): TrustedSystemItem {
  return {
    autoCreate: true,
    code: '',
    defaultDeptId: '',
    defaultPostId: '',
    defaultRoleIds: [],
    entryUrl: '',
    identityField: 'userName',
  };
}

function parseTrustedSystem(raw: any): TrustedSystemItem {
  const identityField =
    raw?.identityField === 'mobilePhone' ? 'mobilePhone' : 'userName';
  return {
    autoCreate: raw?.autoCreate === undefined ? true : Boolean(raw.autoCreate),
    code: typeof raw?.code === 'string' ? raw.code : '',
    defaultDeptId:
      raw?.defaultDeptId === undefined || raw?.defaultDeptId === null
        ? ''
        : String(raw.defaultDeptId),
    defaultPostId:
      raw?.defaultPostId === undefined || raw?.defaultPostId === null
        ? ''
        : String(raw.defaultPostId),
    defaultRoleIds: Array.isArray(raw?.defaultRoleIds)
      ? raw.defaultRoleIds
          .filter((item: any) => item !== undefined && item !== null)
          .map(String)
      : [],
    entryUrl: typeof raw?.entryUrl === 'string' ? raw.entryUrl : '',
    identityField,
  };
}

function parseConfig(raw?: string): SsoConfigModel {
  let parsed: any = {};
  if (raw && raw.trim()) {
    try {
      const value = JSON.parse(raw);
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        parsed = value;
      }
    } catch {
      parsed = {};
    }
  }
  const parsedTtl = Number(parsed?.ticketTtlSeconds);
  return {
    systemCode: typeof parsed?.systemCode === 'string' ? parsed.systemCode : '',
    ticketTtlSeconds:
      Number.isFinite(parsedTtl) && parsedTtl > 0 ? parsedTtl : 60,
    trustedSystems: Array.isArray(parsed?.trustedSystems)
      ? parsed.trustedSystems
          .filter((item: any) => item && typeof item === 'object')
          .map((item: any) => parseTrustedSystem(item))
      : [],
  };
}

function serializeConfig(): string {
  const ttl = Number(model.ticketTtlSeconds);
  const payload = {
    systemCode: model.systemCode ?? '',
    ticketTtlSeconds: Number.isFinite(ttl) && ttl > 0 ? ttl : 60,
    trustedSystems: model.trustedSystems.map((item) => {
      const trusted: Record<string, any> = {
        code: item.code ?? '',
        entryUrl: item.entryUrl ?? '',
        identityField:
          item.identityField === 'mobilePhone' ? 'mobilePhone' : 'userName',
        autoCreate: item.autoCreate !== false,
      };
      const roleIds = (item.defaultRoleIds ?? []).map(String).filter(Boolean);
      if (roleIds.length > 0) {
        trusted.defaultRoleIds = roleIds;
      }
      if (item.defaultDeptId) {
        trusted.defaultDeptId = String(item.defaultDeptId);
      }
      if (item.defaultPostId) {
        trusted.defaultPostId = String(item.defaultPostId);
      }
      return trusted;
    }),
  };
  return JSON.stringify(payload);
}

function inferViewMode(config: SsoConfigModel): ViewMode {
  if (config.trustedSystems.some((item) => item.entryUrl.trim() !== '')) {
    return 'issuer';
  }
  if (
    config.trustedSystems.some(
      (item) =>
        item.defaultRoleIds.length > 0 ||
        item.defaultDeptId !== '' ||
        item.defaultPostId !== '',
    )
  ) {
    return 'receiver';
  }
  return 'issuer';
}

function emitSerialized() {
  const serialized = serializeConfig();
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
  const parsed = parseConfig(incoming);
  model.systemCode = parsed.systemCode;
  model.ticketTtlSeconds = parsed.ticketTtlSeconds;
  model.trustedSystems = parsed.trustedSystems;
  lastSerialized = incoming;
  viewMode.value = inferViewMode(parsed);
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

const identityOptions = computed(() => [
  {
    label: $t('sys.ssoEditor.identityUserName'),
    value: 'userName',
  },
  {
    label: $t('sys.ssoEditor.identityMobilePhone'),
    value: 'mobilePhone',
  },
]);

const prettyJson = computed(() => {
  try {
    return JSON.stringify(JSON.parse(serializeConfig()), null, 2);
  } catch {
    return serializeConfig();
  }
});

const issuerFlow = computed(() => [
  $t('sys.ssoEditor.flowIssuer1'),
  $t('sys.ssoEditor.flowIssuer2'),
  $t('sys.ssoEditor.flowIssuer3'),
  $t('sys.ssoEditor.flowIssuer4'),
  $t('sys.ssoEditor.flowIssuer5'),
]);

const receiverFlow = computed(() => [
  $t('sys.ssoEditor.flowReceiver1'),
  $t('sys.ssoEditor.flowReceiver2'),
  $t('sys.ssoEditor.flowReceiver3'),
  $t('sys.ssoEditor.flowReceiver4'),
  $t('sys.ssoEditor.flowReceiver5'),
]);

const issuerTicketCode = computed(() =>
  [
    'POST /sys/sso/ticket',
    `Authorization: Bearer <${$t('sys.ssoEditor.issuerTokenPlaceholder')}>`,
    '',
    '{',
    '  "target": "sys-b",',
    '  "redirect": "/dashboard"',
    '}',
  ].join('\n'),
);

const issuerResponseCode = computed(() =>
  [
    '{',
    '  "ticket": "eyJ...",',
    '  "url": "https://receiver.example.com/auth/sso?ticket=...&redirect=%2Fdashboard"',
    '}',
  ].join('\n'),
);

const issuerJumpCode = computed(() =>
  [
    "import { jumpToSso } from '#/util/sso';",
    '',
    $t('sys.ssoEditor.issuerJumpComment'),
    "await jumpToSso('sys-b', '/dashboard');",
  ].join('\n'),
);

const receiverExchangeCode = computed(() =>
  ['POST /sys/sso/exchange', '{', '  "ticket": "eyJ..."', '}'].join('\n'),
);

function addTrustedSystem() {
  model.trustedSystems.push(createEmptyTrustedSystem());
}

function removeTrustedSystem(index: number) {
  model.trustedSystems.splice(index, 1);
}

function handleViewChange(value: any) {
  viewMode.value = value === 'receiver' ? 'receiver' : 'issuer';
}

function handleTtlChange(value: any) {
  const num = Number(value);
  model.ticketTtlSeconds = Number.isFinite(num) && num > 0 ? num : 60;
}

function updateIdentityField(item: TrustedSystemItem, value: any) {
  item.identityField = value === 'mobilePhone' ? 'mobilePhone' : 'userName';
}

function updateRoleIds(item: TrustedSystemItem, value: any) {
  item.defaultRoleIds = Array.isArray(value) ? value.map(String) : [];
}

function updateDeptId(item: TrustedSystemItem, value: any) {
  item.defaultDeptId =
    value === undefined || value === null ? '' : String(value);
}

function updatePostId(item: TrustedSystemItem, value: any) {
  item.defaultPostId =
    value === undefined || value === null ? '' : String(value);
}

function normalizeTestRedirect(): string {
  const raw = (testResult.redirect || '').trim();
  if (!raw) {
    return '/';
  }
  const invalid =
    !raw.startsWith('/') ||
    raw.startsWith('//') ||
    raw.includes('\\') ||
    raw.includes('\r') ||
    raw.includes('\n') ||
    raw.startsWith('/auth/sso') ||
    raw.startsWith('/auth/callback');
  if (invalid) {
    message.warning($t('sys.ssoEditor.redirectInvalid'));
    return '';
  }
  return raw;
}

async function requestTestTicket(target: string) {
  const redirect = normalizeTestRedirect();
  if (!redirect) {
    return;
  }
  const result: any = await getSsoTicketApi({ redirect, target });
  testResult.target = target;
  testResult.url = result?.url || '';
  testResult.open = true;
}

async function handleTestTicket(item: TrustedSystemItem, index: number) {
  const target = item.code.trim();
  if (!target) {
    message.warning($t('sys.ssoEditor.codeRequired'));
    return;
  }
  testResult.target = target;
  testResult.redirect = '/';
  testingIndex.value = index;
  try {
    await requestTestTicket(target);
  } catch (error: any) {
    const msg =
      error?.data?.msg ||
      error?.response?.data?.msg ||
      error?.message ||
      $t('sys.ssoEditor.testTicketFailed');
    message.error(msg);
  } finally {
    testingIndex.value = null;
  }
}

async function refreshTestTicket() {
  const target = testResult.target.trim();
  if (!target) {
    message.warning($t('sys.ssoEditor.codeRequired'));
    return;
  }
  testingIndex.value = -1;
  try {
    await requestTestTicket(target);
  } catch (error: any) {
    const msg =
      error?.data?.msg ||
      error?.response?.data?.msg ||
      error?.message ||
      $t('sys.ssoEditor.testTicketFailed');
    message.error(msg);
  } finally {
    testingIndex.value = null;
  }
}

async function copyText(text: string) {
  try {
    await copy(text);
    message.success($t('sys.ssoEditor.copySuccess'));
  } catch {
    message.error($t('sys.ssoEditor.copyFailed'));
  }
}

function copyJson() {
  return copyText(prettyJson.value);
}

function copyTicketUrl() {
  if (testResult.url) {
    return copyText(testResult.url);
  }
}

function openTarget() {
  if (testResult.url) {
    window.open(testResult.url, '_blank', 'noopener,noreferrer');
  }
}
</script>

<template>
  <div class="sso-config-editor w-full space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <RadioGroup
        :value="viewMode"
        button-style="solid"
        @update:value="handleViewChange"
      >
        <Radio value="issuer">{{ $t('sys.ssoEditor.viewIssuer') }}</Radio>
        <Radio value="receiver">{{ $t('sys.ssoEditor.viewReceiver') }}</Radio>
      </RadioGroup>
      <div class="ml-auto flex gap-2">
        <Button size="small" @click="showJsonModal = true">
          {{ $t('sys.ssoEditor.viewJson') }}
        </Button>
        <Button size="small" @click="showHelpDrawer = true">
          {{ $t('sys.ssoEditor.accessGuide') }}
        </Button>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-3">
        <div class="mb-1 text-sm">{{ $t('sys.ssoEditor.systemCode') }}</div>
        <Input
          v-model:value="model.systemCode"
          :placeholder="$t('sys.ssoEditor.systemCodePlaceholder')"
          allow-clear
        />
      </div>

      <div v-if="viewMode === 'issuer'" class="mb-3 max-w-xs">
        <div class="mb-1 text-sm">{{ $t('sys.ssoEditor.ticketTtl') }}</div>
        <InputNumber
          :value="model.ticketTtlSeconds"
          :min="1"
          :max="600"
          :precision="0"
          class="w-full"
          @update:value="handleTtlChange"
        />
        <div class="mt-1 text-xs text-muted-foreground">
          {{ $t('sys.ssoEditor.ticketTtlHelp') }}
        </div>
      </div>

      <div class="mb-2 flex items-center justify-between">
        <span class="text-sm font-medium">
          {{ $t('sys.ssoEditor.trustedSystems') }}
        </span>
        <Button size="small" @click="addTrustedSystem">
          {{ $t('sys.ssoEditor.addTrustedSystem') }}
        </Button>
      </div>

      <div
        v-if="model.trustedSystems.length === 0"
        class="py-3 text-center text-sm text-muted-foreground"
      >
        {{ $t('sys.ssoEditor.emptyTrustedSystems') }}
      </div>

      <div
        v-for="(item, index) in model.trustedSystems"
        :key="index"
        class="mb-3 rounded border border-border p-3 last:mb-0"
      >
        <div class="mb-2 flex items-center justify-between">
          <span class="text-sm font-medium">
            {{ $t('sys.ssoEditor.trustedSystemIndex', { index: index + 1 }) }}
          </span>
          <Button
            danger
            size="small"
            type="text"
            @click="removeTrustedSystem(index)"
          >
            {{ $t('sys.ssoEditor.remove') }}
          </Button>
        </div>

        <div class="grid gap-3 md:grid-cols-2">
          <div>
            <div class="mb-1 text-sm">
              {{ $t('sys.ssoEditor.trustedCode') }}
            </div>
            <Input
              v-model:value="item.code"
              :placeholder="$t('sys.ssoEditor.trustedCodePlaceholder')"
              allow-clear
            />
          </div>
          <div>
            <div class="mb-1 text-sm">
              {{ $t('sys.ssoEditor.identityField') }}
            </div>
            <Select
              :value="item.identityField"
              :options="identityOptions"
              class="w-full"
              @update:value="(val: any) => updateIdentityField(item, val)"
            />
          </div>

          <template v-if="viewMode === 'issuer'">
            <div class="md:col-span-2">
              <div class="mb-1 text-sm">
                {{ $t('sys.ssoEditor.entryUrl') }}
              </div>
              <Input
                v-model:value="item.entryUrl"
                :placeholder="$t('sys.ssoEditor.entryUrlPlaceholder')"
                allow-clear
              />
            </div>
            <div class="md:col-span-2">
              <Button
                size="small"
                :loading="testingIndex === index"
                @click="handleTestTicket(item, index)"
              >
                {{ $t('sys.ssoEditor.testTicket') }}
              </Button>
            </div>
          </template>

          <template v-else>
            <div
              class="flex items-center justify-between rounded bg-muted px-3 py-2 md:col-span-2"
            >
              <span class="text-sm">{{ $t('sys.ssoEditor.autoCreate') }}</span>
              <Switch v-model:checked="item.autoCreate" />
            </div>

            <div v-if="item.autoCreate" class="md:col-span-2">
              <div class="mb-2 text-sm font-medium">
                {{ $t('sys.ssoEditor.autoCreateDefaults') }}
              </div>
              <div class="grid gap-3 md:grid-cols-2">
                <div class="md:col-span-2">
                  <div class="mb-1 text-sm">
                    {{ $t('sys.ssoEditor.defaultRoleIds') }}
                  </div>
                  <ApiSelect
                    :value="item.defaultRoleIds"
                    api="/sys/role/select"
                    mode="multiple"
                    number-to-string
                    :placeholder="$t('sys.ssoEditor.defaultRoleIdsPlaceholder')"
                    allow-clear
                    class="w-full"
                    @update:value="(val: any) => updateRoleIds(item, val)"
                  />
                </div>
                <div>
                  <div class="mb-1 text-sm">
                    {{ $t('sys.ssoEditor.defaultDeptId') }}
                  </div>
                  <ApiTreeSelect
                    :value="item.defaultDeptId || undefined"
                    api="/sys/dept/tree"
                    label-field="name"
                    value-field="id"
                    number-to-string
                    allow-clear
                    :placeholder="$t('sys.ssoEditor.defaultDeptIdPlaceholder')"
                    class="w-full"
                    @update:value="(val: any) => updateDeptId(item, val)"
                  />
                </div>
                <div>
                  <div class="mb-1 text-sm">
                    {{ $t('sys.ssoEditor.defaultPostId') }}
                  </div>
                  <ApiSelect
                    :value="item.defaultPostId || undefined"
                    api="/sys/post/select"
                    number-to-string
                    show-search
                    allow-clear
                    :placeholder="$t('sys.ssoEditor.defaultPostIdPlaceholder')"
                    class="w-full"
                    @update:value="(val: any) => updatePostId(item, val)"
                  />
                </div>
              </div>
            </div>
            <div v-else class="text-xs text-muted-foreground md:col-span-2">
              {{ $t('sys.ssoEditor.autoCreateOffTip') }}
            </div>
          </template>
        </div>
      </div>
    </div>

    <Modal
      v-model:open="showJsonModal"
      :title="$t('sys.ssoEditor.viewJson')"
      :footer="null"
    >
      <pre class="sso-json-pre">{{ prettyJson }}</pre>
      <div class="mt-3 flex justify-end">
        <Button size="small" @click="copyJson">
          {{ $t('sys.ssoEditor.copyJson') }}
        </Button>
      </div>
    </Modal>

    <Modal
      v-model:open="testResult.open"
      :footer="null"
      :title="$t('sys.ssoEditor.testTicketTitle')"
    >
      <div class="space-y-2 text-sm">
        <div>
          <span class="text-muted-foreground">
            {{ $t('sys.ssoEditor.testTicketTarget') }}：
          </span>
          {{ testResult.target }}
        </div>
        <div class="flex items-end gap-2">
          <div class="flex-1">
            <div class="mb-1 text-muted-foreground">
              {{ $t('sys.ssoEditor.testRedirect') }}：
            </div>
            <Input
              v-model:value="testResult.redirect"
              :placeholder="$t('sys.ssoEditor.testRedirectPlaceholder')"
              allow-clear
              @press-enter="refreshTestTicket"
            />
          </div>
          <Button
            :loading="testingIndex === -1"
            size="small"
            @click="refreshTestTicket"
          >
            {{ $t('sys.ssoEditor.refreshTestLink') }}
          </Button>
        </div>
        <div class="text-muted-foreground">
          {{ $t('sys.ssoEditor.testTicketUrl') }}：
        </div>
        <pre class="sso-url-pre">{{ testResult.url }}</pre>
        <div class="text-xs text-[#d48806]">
          {{ $t('sys.ssoEditor.testTicketHint1') }}
        </div>
        <div class="text-xs text-[#d48806]">
          {{ $t('sys.ssoEditor.testTicketHint2') }}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <Button size="small" @click="copyTicketUrl">
            {{ $t('sys.ssoEditor.copyLink') }}
          </Button>
          <Button
            :disabled="!testResult.url"
            size="small"
            type="primary"
            @click="openTarget"
          >
            {{ $t('sys.ssoEditor.openTarget') }}
          </Button>
        </div>
      </div>
    </Modal>

    <Drawer
      v-model:open="showHelpDrawer"
      :title="$t('sys.ssoEditor.accessGuide')"
      width="min(620px, 92vw)"
    >
      <Tabs>
        <TabPane key="issuer" :tab="$t('sys.ssoEditor.issuerTab')">
          <div class="space-y-4">
            <Alert :message="$t('sys.ssoEditor.issuerAlert')" type="warning" />
            <div class="flex flex-wrap items-center gap-1">
              <template v-for="(step, idx) in issuerFlow" :key="step">
                <span
                  class="rounded bg-blue-50 px-2 py-1 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                >
                  {{ step }}
                </span>
                <span
                  v-if="idx < issuerFlow.length - 1"
                  class="text-muted-foreground"
                >
                  →
                </span>
              </template>
            </div>
            <div>
              <div class="mb-1 text-sm font-medium">
                {{ $t('sys.ssoEditor.issuerStep1Title') }}
              </div>
              <p class="text-xs leading-5 text-muted-foreground">
                {{ $t('sys.ssoEditor.issuerStep1Desc') }}
              </p>
            </div>
            <div>
              <div class="mb-2 text-sm font-medium">
                {{ $t('sys.ssoEditor.issuerStep2Title') }}
              </div>
              <pre class="sso-guide-pre">{{ issuerTicketCode }}</pre>
            </div>
            <div>
              <div class="mb-2 text-sm font-medium">
                {{ $t('sys.ssoEditor.issuerStep3Title') }}
              </div>
              <pre class="sso-guide-pre">{{ issuerResponseCode }}</pre>
            </div>
            <div>
              <div class="mb-2 text-sm font-medium">
                {{ $t('sys.ssoEditor.issuerStep4Title') }}
              </div>
              <pre class="sso-guide-pre">{{ issuerJumpCode }}</pre>
            </div>
          </div>
        </TabPane>
        <TabPane key="receiver" :tab="$t('sys.ssoEditor.receiverTab')">
          <div class="space-y-4">
            <Alert
              :message="$t('sys.ssoEditor.receiverAlert')"
              type="success"
            />
            <div class="flex flex-wrap items-center gap-1">
              <template v-for="(step, idx) in receiverFlow" :key="step">
                <span
                  class="rounded bg-blue-50 px-2 py-1 text-xs text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                >
                  {{ step }}
                </span>
                <span
                  v-if="idx < receiverFlow.length - 1"
                  class="text-muted-foreground"
                >
                  →
                </span>
              </template>
            </div>
            <div>
              <div class="mb-1 text-sm font-medium">
                {{ $t('sys.ssoEditor.receiverStep1Title') }}
              </div>
              <p class="text-xs leading-5 text-muted-foreground">
                {{ $t('sys.ssoEditor.receiverStep1Desc') }}
              </p>
            </div>
            <div>
              <div class="mb-1 text-sm font-medium">
                {{ $t('sys.ssoEditor.receiverStep2Title') }}
              </div>
              <p class="mb-2 text-xs leading-5 text-muted-foreground">
                {{ $t('sys.ssoEditor.receiverStep2Desc') }}
              </p>
              <pre class="sso-guide-pre">{{ receiverExchangeCode }}</pre>
            </div>
            <div>
              <div class="mb-1 text-sm font-medium">
                {{ $t('sys.ssoEditor.receiverStep3Title') }}
              </div>
              <p class="text-xs leading-5 text-muted-foreground">
                {{ $t('sys.ssoEditor.receiverStep3Desc') }}
              </p>
            </div>
            <p class="text-xs leading-5 text-muted-foreground">
              {{ $t('sys.ssoEditor.receiverNote') }}
            </p>
          </div>
        </TabPane>
      </Tabs>
    </Drawer>
  </div>
</template>

<style lang="less" scoped>
.sso-config-editor {
  width: 100%;
}

.sso-json-pre,
.sso-url-pre,
.sso-guide-pre {
  overflow: auto;
  border-radius: 0.25rem;
  color: hsl(var(--foreground));
  background: hsl(var(--muted));
  font-size: 0.75rem;
}

.sso-json-pre {
  max-height: 60vh;
  padding: 0.75rem;
  white-space: pre-wrap;
  word-break: break-all;
}

.sso-url-pre {
  max-height: 10rem;
  padding: 0.5rem;
  white-space: pre-wrap;
  word-break: break-all;
}

.sso-guide-pre {
  padding: 0.75rem;
  line-height: 1.5;
  white-space: pre;
}
</style>
