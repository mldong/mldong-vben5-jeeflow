<script lang="ts" setup>
import type {
  HomePathConfigModel,
  HomePathRuleModel,
  HomePathSelectorField,
} from '#/views/sys/config/home-path-config';

import { computed, reactive, ref, watch } from 'vue';

import { useClipboard } from '@vueuse/core';
import { Alert, Button, Input, message, Modal } from 'ant-design-vue';

import { $t } from '#/locales';
import {
  createDefaultHomePathConfig,
  createHomePathRule,
  getHomePathRuleTier,
  parseHomePathConfigModel,
  serializeHomePathConfigModel,
} from '#/views/sys/config/home-path-config';

import ApiSelect from './api-select.vue';
import ApiTreeSelect from './api-tree-select.vue';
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

const model = reactive<HomePathConfigModel>(createDefaultHomePathConfig());
const showJsonModal = ref(false);

let lastSerialized = '';
let initialized = false;

const { copy } = useClipboard({ legacy: true });

const ruleKeys = new WeakMap<HomePathRuleModel, number>();
let ruleKeySeed = 0;

function ruleKey(rule: HomePathRuleModel): number {
  let key = ruleKeys.get(rule);
  if (key === undefined) {
    key = ++ruleKeySeed;
    ruleKeys.set(rule, key);
  }
  return key;
}

const TIER_GROUPS = [
  { descKey: 'tierUsersDesc', tier: 1, titleKey: 'tierUsers' },
  { descKey: 'tierPostsDesc', tier: 2, titleKey: 'tierPosts' },
  { descKey: 'tierDeptsDesc', tier: 3, titleKey: 'tierDepts' },
  { descKey: 'tierRolesDesc', tier: 4, titleKey: 'tierRoles' },
  { descKey: 'tierUnassignedDesc', tier: 0, titleKey: 'tierUnassigned' },
] as const;

const groupedRules = computed(() =>
  TIER_GROUPS.map((group) => {
    const items = model.rules
      .map((rule, index) => ({ index, rule }))
      .filter(({ rule }) => getHomePathRuleTier(rule) === group.tier);
    return {
      ...group,
      items: items.map((item, i) => ({
        ...item,
        isFirst: i === 0,
        isLast: i === items.length - 1,
      })),
    };
  }).filter((group) => group.tier !== 0 || group.items.length > 0),
);

function emitSerialized() {
  const serialized = serializeHomePathConfigModel(model);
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
  const parsed = parseHomePathConfigModel(incoming);
  model.defaultHomePath = parsed.defaultHomePath;
  model.rules = parsed.rules;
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

function addRule() {
  model.rules.push(createHomePathRule());
}

function removeRule(rule: HomePathRuleModel) {
  const index = model.rules.indexOf(rule);
  if (index !== -1) {
    model.rules.splice(index, 1);
  }
}

function moveRule(rule: HomePathRuleModel, direction: -1 | 1) {
  const index = model.rules.indexOf(rule);
  if (index === -1) {
    return;
  }
  const tier = getHomePathRuleTier(rule);
  const sameTierIndexes = model.rules
    .map((item, i) => ({ i, tier: getHomePathRuleTier(item) }))
    .filter((item) => item.tier === tier)
    .map((item) => item.i);
  const pos = sameTierIndexes.indexOf(index);
  const targetPos = pos + direction;
  if (pos < 0 || targetPos < 0 || targetPos >= sameTierIndexes.length) {
    return;
  }
  const targetIndex = sameTierIndexes[targetPos];
  const current = model.rules[index];
  const target =
    targetIndex === undefined ? undefined : model.rules[targetIndex];
  if (
    current === undefined ||
    target === undefined ||
    targetIndex === undefined
  ) {
    return;
  }
  model.rules[targetIndex] = current;
  model.rules[index] = target;
}

function setRuleList(
  rule: HomePathRuleModel,
  field: HomePathSelectorField,
  value: unknown,
) {
  rule[field] = Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean)
    : [];
}

const prettyJson = computed(() => {
  try {
    return JSON.stringify(
      JSON.parse(serializeHomePathConfigModel(model)),
      null,
      2,
    );
  } catch {
    return serializeHomePathConfigModel(model);
  }
});

async function copyJson() {
  try {
    await copy(prettyJson.value);
    message.success($t('sys.homePathEditor.copySuccess'));
  } catch {
    message.error($t('sys.homePathEditor.copyFailed'));
  }
}
</script>

<template>
  <div class="home-path-config-editor w-full space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <Alert
        class="min-w-0 flex-1"
        :message="$t('sys.homePathEditor.tip')"
        show-icon
        type="info"
      />
      <div class="flex gap-2">
        <Button size="small" @click="showJsonModal = true">
          {{ $t('sys.homePathEditor.viewJson') }}
        </Button>
        <Button size="small" @click="copyJson">
          {{ $t('sys.homePathEditor.copyJson') }}
        </Button>
      </div>
    </div>

    <div class="rounded border border-border p-3">
      <div class="mb-1 text-sm font-medium">
        {{ $t('sys.homePathEditor.defaultTitle') }}
      </div>
      <Input
        v-model:value="model.defaultHomePath"
        allow-clear
        :placeholder="$t('sys.homePathEditor.defaultHomePathPlaceholder')"
      />
      <div class="mt-1 text-xs text-muted-foreground">
        {{ $t('sys.homePathEditor.defaultHomePathTip') }}
      </div>
    </div>

    <div
      v-for="group in groupedRules"
      :key="group.tier"
      class="rounded border border-border p-3"
    >
      <div class="mb-3">
        <div class="text-sm font-medium">
          {{ $t(`sys.homePathEditor.${group.titleKey}`) }}
        </div>
        <div class="text-xs text-muted-foreground">
          {{ $t(`sys.homePathEditor.${group.descKey}`) }}
        </div>
      </div>

      <div
        v-if="group.items.length === 0"
        class="text-xs text-muted-foreground"
      >
        {{ $t('sys.homePathEditor.emptyTier') }}
      </div>

      <div v-else class="space-y-3">
        <div
          v-for="item in group.items"
          :key="ruleKey(item.rule)"
          class="rounded border border-border p-3"
        >
          <div class="mb-2 flex flex-wrap items-center gap-2">
            <Input
              v-model:value="item.rule.name"
              class="min-w-40 flex-1"
              :placeholder="$t('sys.homePathEditor.ruleNamePlaceholder')"
            />
            <Input
              v-model:value="item.rule.homePath"
              class="min-w-50 flex-1"
              :placeholder="$t('sys.homePathEditor.ruleHomePathPlaceholder')"
            />
            <div class="flex gap-1">
              <Button
                :disabled="item.isFirst"
                size="small"
                @click="moveRule(item.rule, -1)"
              >
                {{ $t('sys.homePathEditor.moveUp') }}
              </Button>
              <Button
                :disabled="item.isLast"
                size="small"
                @click="moveRule(item.rule, 1)"
              >
                {{ $t('sys.homePathEditor.moveDown') }}
              </Button>
              <Button danger size="small" @click="removeRule(item.rule)">
                {{ $t('sys.homePathEditor.remove') }}
              </Button>
            </div>
          </div>
          <div class="grid gap-3 md:grid-cols-2">
            <div>
              <div class="mb-1 text-xs text-muted-foreground">
                {{ $t('sys.homePathEditor.usersLabel') }}
              </div>
              <UserSelect
                :value="item.rule.users"
                :placeholder="$t('sys.homePathEditor.usersPlaceholder')"
                class="w-full"
                multiple
                value-field="userName"
                value-mode="field"
                @update:value="
                  (val: any) => setRuleList(item.rule, 'users', val)
                "
              />
            </div>
            <div>
              <div class="mb-1 text-xs text-muted-foreground">
                {{ $t('sys.homePathEditor.postsLabel') }}
              </div>
              <ApiSelect
                :value="item.rule.posts"
                :params="{ valueKey: 'code' }"
                :placeholder="$t('sys.homePathEditor.postsPlaceholder')"
                allow-clear
                api="/sys/post/select"
                class="w-full"
                mode="multiple"
                show-search
                @update:value="
                  (val: any) => setRuleList(item.rule, 'posts', val)
                "
              />
            </div>
            <div>
              <div class="mb-1 text-xs text-muted-foreground">
                {{ $t('sys.homePathEditor.deptsLabel') }}
              </div>
              <ApiTreeSelect
                :value="item.rule.depts"
                :placeholder="$t('sys.homePathEditor.deptsPlaceholder')"
                allow-clear
                api="/sys/dept/tree"
                check-strictly
                class="w-full"
                label-field="name"
                multiple
                tree-checkable
                value-field="code"
                @update:value="
                  (val: any) => setRuleList(item.rule, 'depts', val)
                "
              />
            </div>
            <div>
              <div class="mb-1 text-xs text-muted-foreground">
                {{ $t('sys.homePathEditor.rolesLabel') }}
              </div>
              <ApiSelect
                :value="item.rule.roles"
                :params="{ valueKey: 'code' }"
                :placeholder="$t('sys.homePathEditor.rolesPlaceholder')"
                allow-clear
                api="/sys/role/select"
                class="w-full"
                mode="multiple"
                show-search
                @update:value="
                  (val: any) => setRuleList(item.rule, 'roles', val)
                "
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <Button type="dashed" block @click="addRule">
      {{ $t('sys.homePathEditor.addRule') }}
    </Button>

    <Modal
      v-model:open="showJsonModal"
      :title="$t('sys.homePathEditor.viewJson')"
      :footer="null"
    >
      <pre class="home-path-json-pre">{{ prettyJson }}</pre>
      <div class="mt-3 flex justify-end">
        <Button size="small" @click="copyJson">
          {{ $t('sys.homePathEditor.copyJson') }}
        </Button>
      </div>
    </Modal>
  </div>
</template>

<style lang="less" scoped>
.home-path-config-editor {
  width: 100%;
}

.home-path-json-pre {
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
