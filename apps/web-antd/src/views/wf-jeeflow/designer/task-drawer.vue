<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';

import {
  Button,
  Checkbox,
  Drawer,
  Input,
  InputNumber,
  RadioButton,
  RadioGroup,
  Select,
  Switch,
  TabPane,
  Tabs,
  TreeSelect,
} from 'ant-design-vue';

import { sysDeptTree } from '#/api/sys/dept';
import { getByDictType } from '#/api/sys/dict';
import { sysPostPage } from '#/api/sys/post';
import { sysRolePage } from '#/api/sys/role';
import { DynamicSchemaForm } from '#/components/dynamic-schema-form';
import UserSelect from '#/components/form/components/user-select';

type PermissionType = 1 | 2 | 3;

const visible = ref(false);
const node = ref<any>(null);
const lf = ref<any>(null);
const form = ref<Record<string, any>>({});
const activeTab = ref('base');
const enableFieldPerm = ref(false);
const instanceUrl = ref('');
const formPreviewRef = ref();
const fieldPermissions = ref<
  Array<{ fieldName: string; label: string; permission: PermissionType }>
>([]);
const isInitingPerm = ref(false);

const taskFormOptions: Array<{ label: string; value: string }> = [
  // SchemaTfForm 是 jeeflow-ui 保留的元数据表单占位名，运行期走内置 SchemaForm
  { label: '元数据表单', value: 'SchemaTfForm' },
];
const tfFormModules = import.meta.glob('../../../**/tf-form/*.vue', {
  eager: true,
}) as Record<string, any>;
Object.values(tfFormModules).forEach((mod) => {
  const def = mod?.default ?? {};
  if (
    !def.name ||
    def.name === 'SchemaTfForm' ||
    String(def.name).includes('-ignore')
  )
    return;
  taskFormOptions.push({
    label: String(def.title ?? def.name),
    value: String(def.name),
  });
});

const assignmentOptions = ref<Array<{ label: string; value: string }>>([]);
const candidateHandlerOptions = ref<Array<{ label: string; value: string }>>(
  [],
);
const preInterceptorOptions = ref<Array<{ label: string; value: string }>>([]);
const postInterceptorOptions = ref<Array<{ label: string; value: string }>>([]);
const deptTreeData = ref<any[]>([]);
const roleOptions = ref<Array<{ label: string; value: string }>>([]);
const postOptions = ref<Array<{ label: string; value: string }>>([]);

const performOptions = [
  { label: '任意一人', value: 'ANY' },
  { label: '全部参与', value: 'ALL' },
];
const countersignOptions = [
  { label: '并行会签', value: 'PARALLEL' },
  { label: '顺序会签', value: 'SEQUENTIAL' },
];
const reapplyOptions = [
  { label: '按流程重新审批', value: 'NORMAL' },
  { label: '直接返回本节点', value: 'RETURN_TO_SOURCE' },
];
const collabOptions = [
  { label: '不启用', value: 'none' },
  { label: '后加签', value: 'afterSign' },
  { label: '动态会签（征询）', value: 'dynamicCountersign' },
];
const scopeOptions = [
  { label: '全部', value: 'ALL' },
  { label: '当前部门', value: 'CURRENT_DEPT' },
  { label: '当前部门及子部门', value: 'CURRENT_DEPT_AND_CHILDREN' },
  { label: '指定部门', value: 'SPECIFIED_DEPT' },
  { label: '指定人员', value: 'SPECIFIED_USER' },
];
const autoExecuteOptions = [
  { label: '是', value: 'Y' },
  { label: '否', value: 'N' },
];
const normalActions = [
  { label: '同意', value: 'AGREE' },
  { label: '拒绝', value: 'REJECT' },
  { label: '退回上一步', value: 'ROLLBACK' },
  { label: '退回发起人', value: 'ROLLBACK_TO_OPERATOR' },
  { label: '跳转', value: 'JUMP' },
];
const countersignActions = [
  { label: '同意', value: 'AGREE' },
  { label: '会签拒绝', value: 'COUNTERSIGN_DISAGREE' },
  { label: '加签', value: 'ADD_CANDIDATE' },
];

const showCountersign = computed(() => form.value.performType === 'ALL');
const showRounds = computed(
  () =>
    form.value.collabMode === 'afterSign' ||
    form.value.collabMode === 'dynamicCountersign',
);
const actionOptions = computed(() =>
  form.value.performType === 'ALL' ? countersignActions : normalActions,
);
const showScopeDept = computed(
  () => form.value.userScopeType === 'SPECIFIED_DEPT',
);
const showScopeUser = computed(
  () => form.value.userScopeType === 'SPECIFIED_USER',
);
const showCandidatePosts = computed(() =>
  String(form.value.candidateHandler || '').endsWith('PostCandidateHandler'),
);
const showCandidateDept = computed(() => {
  const handler = String(form.value.candidateHandler || '');
  return (
    handler.endsWith('DeptLeaderCandidateHandler') ||
    handler.endsWith('DeptMainLeaderCandidateHandler')
  );
});

const processDefine = computed(() => ({
  name: lf.value?.graphModel?.name ?? '',
  jsonObject: { __schema__: lf.value?.graphModel?.__schema__ },
}));
const previewSchemaData = computed(
  () => processDefine.value.jsonObject.__schema__ ?? {},
);
const previewFields = computed<any[]>(
  () => formPreviewRef.value?.getFormApi?.()?.getState?.()?.schema ?? [],
);
const previewSignature = computed(() => {
  const names = previewFields.value
    .map((item: any) => item.fieldName)
    .join('|');
  return `${node.value?.id ?? ''}|${instanceUrl.value}|${names}`;
});

const lastPermSignature = ref('');

watch(previewSignature, async (signature) => {
  if (
    previewFields.value.length === 0 ||
    signature === lastPermSignature.value
  ) {
    return;
  }
  lastPermSignature.value = signature;
  await initFieldPermissions();
});

watch(activeTab, async (tab) => {
  if (tab !== 'form' || !enableFieldPerm.value || !instanceUrl.value) return;
  await nextTick();
  if (previewFields.value.length === 0) return;
  lastPermSignature.value = previewSignature.value;
  await initFieldPermissions();
});

function permPatch(fieldName: string, permission: PermissionType) {
  if (permission === 1) return { fieldName, disabled: true, hide: false };
  if (permission === 2) return { fieldName, disabled: false, hide: false };
  return { fieldName, hide: true };
}

async function initFieldPermissions() {
  await nextTick();
  const api = formPreviewRef.value?.getFormApi?.();
  const schema = api?.getState?.()?.schema ?? [];
  if (schema.length === 0) return;
  isInitingPerm.value = true;
  api?.resetValidate?.();
  const id = node.value?.id;
  const nodeField = id ? (lf.value?.getProperties?.(id)?.field ?? {}) : {};
  const list: Array<{
    fieldName: string;
    label: string;
    permission: PermissionType;
  }> = schema.map((item: any) => {
    const saved = Number(nodeField[`PERMISSION_${item.fieldName}`]);
    return {
      fieldName: String(item.fieldName),
      label: String(item.label || item.fieldName),
      permission: ([1, 2, 3].includes(saved) ? saved : 2) as PermissionType,
    };
  });
  api?.updateSchema?.(
    list.map((item) => permPatch(item.fieldName, item.permission)),
  );
  if (id) {
    const field = { ...nodeField };
    list.forEach((item) => {
      field[`PERMISSION_${item.fieldName}`] = item.permission;
    });
    lf.value?.setProperties?.(id, { field });
  }
  fieldPermissions.value = list;
  isInitingPerm.value = false;
}

function changePermission(item: {
  fieldName: string;
  permission: PermissionType;
}) {
  if (isInitingPerm.value) return;
  const api = formPreviewRef.value?.getFormApi?.();
  api?.updateSchema?.([permPatch(item.fieldName, item.permission)]);
  const id = node.value?.id;
  if (!id) return;
  const field = {
    ...lf.value?.getProperties?.(id)?.field,
    [`PERMISSION_${item.fieldName}`]: item.permission,
  };
  lf.value?.setProperties?.(id, { field });
}

async function loadDict(code: string) {
  try {
    const rows = await getByDictType({ dictType: code });
    return (rows ?? []).map((row: Record<string, any>) => ({
      label: String(row.label ?? row.dictLabel ?? row.value ?? ''),
      value: String(row.value ?? row.dictValue ?? row.dictKey ?? ''),
    }));
  } catch {
    return [];
  }
}

function toOptions(rows: any[], valueKey: string) {
  return (rows ?? []).map((row: Record<string, any>) => ({
    label: String(row.name ?? row.code ?? row.id ?? ''),
    value: String(row[valueKey] ?? row.code ?? row.id ?? ''),
  }));
}

onMounted(async () => {
  const [assignment, candidate, pre, post, depts, roles, posts] =
    await Promise.all([
      loadDict('wf_assignment_handler'),
      loadDict('wf_candidate_handler'),
      loadDict('wf_flow_interceptor_pre_process'),
      loadDict('wf_flow_interceptor_post_process'),
      sysDeptTree({}).catch(() => []),
      sysRolePage({ pageNum: 1, pageSize: 500 }).catch(() => null),
      sysPostPage({ pageNum: 1, pageSize: 500 }).catch(() => null),
    ]);
  assignmentOptions.value = assignment;
  candidateHandlerOptions.value = candidate;
  preInterceptorOptions.value = pre;
  postInterceptorOptions.value = post;
  deptTreeData.value = (depts as any[]) ?? [];
  roleOptions.value = toOptions((roles as any)?.rows ?? [], 'code');
  postOptions.value = toOptions((posts as any)?.rows ?? [], 'code');
});

function asList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item: any) => String(item?.value ?? item ?? ''))
      .filter(Boolean);
  }
  return splitList(value);
}

function optionsWithCurrent(
  options: Array<{ label: string; value: string }>,
  current: string,
) {
  if (!current || options.some((item) => item.value === current))
    return options;
  return [...options, { label: current, value: current }];
}

function splitAssignee(raw: unknown) {
  const ids: string[] = [];
  const exprs: string[] = [];
  for (const token of asList(raw)) {
    if (/^\d+$/.test(token)) ids.push(token);
    else exprs.push(token);
  }
  return { ids, exprs: exprs.join(',') };
}

function onDeptChange(
  value: any,
  field: 'candidateDeptIds' | 'userScopeDeptIds',
) {
  const ids = Array.isArray(value)
    ? value.map((item: any) => String(item?.value ?? item)).filter(Boolean)
    : [];
  form.value[field] = ids;
}

function collabModeOf(properties: Record<string, any>) {
  if (properties.allowAddSign) return 'afterSign';
  if (properties.dynamicCountersign) return 'dynamicCountersign';
  return 'none';
}

function open(nodeData: any, lfInstance: any) {
  node.value = nodeData ?? {};
  lf.value = lfInstance;
  const p = nodeData?.properties ?? {};
  const { ids: assigneeIds, exprs: assigneeExpr } = splitAssignee(p.assignee);
  form.value = {
    displayName: p.displayName ?? nodeData?.text?.value ?? '',
    performType: p.performType ?? 'ANY',
    countersignType: p.countersignType ?? 'PARALLEL',
    countersignCompletionCondition: p.countersignCompletionCondition ?? '',
    reapplyMode: p.reapplyMode ?? 'NORMAL',
    collabMode: collabModeOf(p),
    addSignMaxRounds: Number(p.addSignMaxRounds ?? 0),
    allowRecall: Boolean(p.allowRecall),
    assignee: assigneeIds,
    assigneeExpr,
    userScopeType: p.userScopeType ?? p.userScope?.type ?? 'ALL',
    userScopeDeptIds: asList(p.userScopeDeptIds ?? p.userScope?.deptIds),
    userScopeUserIds: asList(p.userScopeUserIds ?? p.userScope?.userIds),
    assignmentHandler: p.assignmentHandler ?? '',
    candidateHandler: p.candidateHandler ?? '',
    candidateUsers: asList(p.candidateUsers),
    candidateGroups: asList(p.candidateGroups),
    candidatePosts: asList(p.candidatePosts),
    candidateDeptIds: asList(p.candidateDeptIds),
    form: p.form ?? '',
    actionAll: false,
    actionBtns: Array.isArray(p.actionBtns) ? [...p.actionBtns] : [],
    reminderTime: p.reminderTime ?? '',
    reminderRepeat: p.reminderRepeat ?? '',
    expireTime: p.expireTime ?? '',
    autoExecute: p.autoExecute ?? 'N',
    callback: p.callback ?? '',
    preInterceptors: p.preInterceptors ?? '',
    postInterceptors: p.postInterceptors ?? '',
  };
  enableFieldPerm.value = Number(lfInstance?.graphModel?.enableFieldPerm) === 1;
  instanceUrl.value = lfInstance?.graphModel?.instanceUrl ?? '';
  fieldPermissions.value = [];
  lastPermSignature.value = '';
  activeTab.value = 'base';
  visible.value = true;
}

function onActionAllChange(value: any) {
  form.value.actionAll = Boolean(value);
  form.value.actionBtns = value ? actionOptions.value.map((x) => x.value) : [];
}

function onActionAllCheck(event: any) {
  onActionAllChange(event?.target?.checked);
}

function onAllowRecall(value: any) {
  form.value.allowRecall = Boolean(value);
}

function splitList(value: unknown): string[] {
  return String(value ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

function save() {
  const id = node.value?.id;
  if (!id || !lf.value) return;
  const f = form.value;
  const next: Record<string, any> = {
    displayName: f.displayName,
    performType: f.performType,
    reapplyMode: f.reapplyMode,
    allowRecall: Boolean(f.allowRecall),
    userScopeType: f.userScopeType || 'ALL',
    addSignMaxRounds: Number(f.addSignMaxRounds) || 0,
    autoExecute: f.autoExecute || 'N',
  };
  if (showCountersign.value) {
    next.countersignType = f.countersignType;
    if (f.countersignCompletionCondition)
      next.countersignCompletionCondition = f.countersignCompletionCondition;
  }
  if (f.collabMode === 'afterSign') next.allowAddSign = true;
  if (f.collabMode === 'dynamicCountersign') next.dynamicCountersign = true;
  if (f.userScopeType === 'SPECIFIED_DEPT')
    next.userScopeDeptIds = splitList(f.userScopeDeptIds);
  if (f.userScopeType === 'SPECIFIED_USER')
    next.userScopeUserIds = splitList(f.userScopeUserIds);
  next.userScope = { type: f.userScopeType || 'ALL' };
  if (f.userScopeType === 'SPECIFIED_DEPT')
    next.userScope.deptIds = next.userScopeDeptIds;
  if (f.userScopeType === 'SPECIFIED_USER')
    next.userScope.userIds = next.userScopeUserIds;
  const assigneeTokens = [
    ...(Array.isArray(f.assignee) ? f.assignee : splitList(f.assignee)),
    ...splitList(f.assigneeExpr),
  ].filter((item, index, list) => list.indexOf(item) === index);
  if (assigneeTokens.length > 0) next.assignee = assigneeTokens.join(',');
  for (const key of [
    'assignmentHandler',
    'candidateHandler',
    'form',
    'reminderTime',
    'reminderRepeat',
    'expireTime',
    'callback',
    'preInterceptors',
    'postInterceptors',
  ]) {
    if (f[key]) next[key] = f[key];
  }
  for (const key of [
    'candidateUsers',
    'candidateGroups',
    'candidatePosts',
    'candidateDeptIds',
  ]) {
    const list = Array.isArray(f[key]) ? f[key] : splitList(f[key]);
    if (list.length > 0) next[key] = [...list];
  }
  if (Array.isArray(f.actionBtns) && f.actionBtns.length > 0)
    next.actionBtns = [...f.actionBtns];
  lf.value.setProperties(id, next);
  // 清掉界面上已取消的键
  for (const key of [
    'assignee',
    'allowAddSign',
    'dynamicCountersign',
    'countersignType',
    'countersignCompletionCondition',
    'userScopeDeptIds',
    'userScopeUserIds',
    'actionBtns',
    'candidateUsers',
    'candidateGroups',
    'candidatePosts',
    'candidateDeptIds',
  ]) {
    if (!(key in next)) lf.value.deleteProperty?.(id, key);
  }
  if (next.displayName) lf.value.updateText?.(id, next.displayName);
  visible.value = false;
}

defineExpose({ open });
</script>

<template>
  <Drawer
    v-model:open="visible"
    title="节点属性"
    width="40%"
    :z-index="2100"
    :mask-closable="true"
  >
    <Tabs v-model:active-key="activeTab">
      <TabPane key="base" tab="常规配置">
        <div class="space-y-4">
          <div>
            <div class="mb-1 text-13px text-gray-500">节点编码</div>
            <Input :value="node?.id" disabled />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">显示名称</div>
            <Input
              v-model:value="form.displayName"
              placeholder="如：部门经理审批"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">参与类型</div>
            <Select
              v-model:value="form.performType"
              class="w-full"
              :options="performOptions"
            />
          </div>
          <div v-if="showCountersign">
            <div class="mb-1 text-13px text-gray-500">会签类型</div>
            <Select
              v-model:value="form.countersignType"
              class="w-full"
              :options="countersignOptions"
            />
          </div>
          <div v-if="showCountersign">
            <div class="mb-1 text-13px text-gray-500">会签完成条件</div>
            <Input
              v-model:value="form.countersignCompletionCondition"
              placeholder="可选，如 1/2"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">
              退回发起人后的重提方式
            </div>
            <Select
              v-model:value="form.reapplyMode"
              class="w-full"
              :options="reapplyOptions"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">办理协同</div>
            <Select
              v-model:value="form.collabMode"
              class="w-full"
              :options="collabOptions"
            />
          </div>
          <div v-if="showRounds">
            <div class="mb-1 text-13px text-gray-500">
              协同轮次上限（0＝不限）
            </div>
            <InputNumber
              v-model:value="form.addSignMaxRounds"
              :min="0"
              class="w-full"
            />
          </div>
          <div class="flex items-center justify-between">
            <span class="text-13px text-gray-500">允许已办撤回</span>
            <Switch :checked="form.allowRecall" @change="onAllowRecall" />
          </div>
        </div>
      </TabPane>

      <TabPane key="user" tab="参与人配置">
        <div class="space-y-4">
          <div>
            <div class="mb-1 text-13px text-gray-500">参与人</div>
            <UserSelect
              v-model:value="form.assignee"
              multiple
              open-type="modal"
              width="900px"
              placeholder="选择参与人"
            />
            <Input
              v-model:value="form.assigneeExpr"
              class="mt-2"
              placeholder="可选：变量 key 或 applicant（保存时拼到参与人）"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">参与人范围</div>
            <Select
              v-model:value="form.userScopeType"
              class="w-full"
              :options="scopeOptions"
            />
          </div>
          <div v-if="showScopeDept">
            <div class="mb-1 text-13px text-gray-500">指定部门</div>
            <TreeSelect
              :value="form.userScopeDeptIds"
              class="w-full"
              multiple
              tree-checkable
              allow-clear
              :tree-data="deptTreeData"
              :field-names="{
                label: 'name',
                value: 'id',
                children: 'children',
              }"
              placeholder="选择部门"
              @change="(v: any) => onDeptChange(v, 'userScopeDeptIds')"
            />
          </div>
          <div v-if="showScopeUser">
            <div class="mb-1 text-13px text-gray-500">指定人员</div>
            <UserSelect
              v-model:value="form.userScopeUserIds"
              multiple
              open-type="modal"
              width="900px"
              placeholder="选择人员"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">参与人处理类</div>
            <Select
              v-model:value="form.assignmentHandler"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
              :options="
                optionsWithCurrent(assignmentOptions, form.assignmentHandler)
              "
              placeholder="选择参与人处理类"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">候选人处理类</div>
            <Select
              v-model:value="form.candidateHandler"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
              :options="
                optionsWithCurrent(
                  candidateHandlerOptions,
                  form.candidateHandler,
                )
              "
              placeholder="选择候选人处理类"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">候选人员</div>
            <UserSelect
              v-model:value="form.candidateUsers"
              multiple
              open-type="modal"
              width="900px"
              placeholder="选择候选人员"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">候选角色</div>
            <Select
              v-model:value="form.candidateGroups"
              class="w-full"
              mode="multiple"
              allow-clear
              show-search
              option-filter-prop="label"
              :options="roleOptions"
              placeholder="选择角色编码"
            />
          </div>
          <div v-if="showCandidatePosts">
            <div class="mb-1 text-13px text-gray-500">候选岗位</div>
            <Select
              v-model:value="form.candidatePosts"
              class="w-full"
              mode="multiple"
              allow-clear
              show-search
              option-filter-prop="label"
              :options="postOptions"
              placeholder="选择岗位编码"
            />
          </div>
          <div v-if="showCandidateDept">
            <div class="mb-1 text-13px text-gray-500">候选部门</div>
            <TreeSelect
              :value="form.candidateDeptIds"
              class="w-full"
              multiple
              tree-checkable
              allow-clear
              :tree-data="deptTreeData"
              :field-names="{
                label: 'name',
                value: 'id',
                children: 'children',
              }"
              placeholder="选择候选部门"
              @change="(v: any) => onDeptChange(v, 'candidateDeptIds')"
            />
          </div>
        </div>
      </TabPane>

      <TabPane key="form" tab="表单配置">
        <div class="space-y-4">
          <template v-if="enableFieldPerm && instanceUrl">
            <div>
              <div class="mb-2 text-14px font-medium">流程表单</div>
              <div
                class="rounded border border-gray-200 p-3 dark:border-gray-700"
              >
                <DynamicSchemaForm
                  ref="formPreviewRef"
                  :table-name="processDefine.name"
                  :schema-data="previewSchemaData"
                />
              </div>
            </div>
            <div v-if="fieldPermissions.length > 0">
              <div class="mb-2 text-14px font-medium">字段权限配置</div>
              <div
                v-for="item in fieldPermissions"
                :key="item.fieldName"
                class="flex items-center justify-between border-b border-dashed border-gray-200 py-2 last:border-b-0 dark:border-gray-700"
              >
                <div class="text-13px">
                  {{ item.label }}
                  <span class="ml-1 text-12px text-gray-400">
                    ({{ item.fieldName }})
                  </span>
                </div>
                <RadioGroup
                  v-model:value="item.permission"
                  button-style="solid"
                  size="small"
                  @change="changePermission(item)"
                >
                  <RadioButton :value="1">只读</RadioButton>
                  <RadioButton :value="2">可编辑</RadioButton>
                  <RadioButton :value="3">不可见</RadioButton>
                </RadioGroup>
              </div>
            </div>
          </template>
          <div v-else class="text-12px text-gray-400">
            流程属性未启用字段权限或未选择业务表单，暂无流程表单预览。
          </div>
          <div>
            <div class="mb-1 text-14px font-medium">任务表单</div>
            <div class="mb-1 text-13px text-gray-500">唯一编码</div>
            <Select
              v-if="taskFormOptions.length > 0"
              v-model:value="form.form"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
              :options="optionsWithCurrent(taskFormOptions, form.form)"
              placeholder="选择唯一编码"
            />
            <Input
              v-else
              v-model:value="form.form"
              placeholder="表单 key，如 leaveForm"
            />
          </div>
          <div>
            <Checkbox :checked="form.actionAll" @change="onActionAllCheck">
              全选操作按钮
            </Checkbox>
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">操作按钮</div>
            <Checkbox.Group
              v-model:value="form.actionBtns"
              :options="actionOptions"
            />
          </div>
        </div>
      </TabPane>

      <TabPane key="advanced" tab="高级配置">
        <div class="space-y-4">
          <div>
            <div class="mb-1 text-13px text-gray-500">提醒时间</div>
            <Input v-model:value="form.reminderTime" placeholder="可选" />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">提醒重复</div>
            <Input v-model:value="form.reminderRepeat" placeholder="可选" />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">期待完成时间</div>
            <Input
              v-model:value="form.expireTime"
              placeholder="变量 key，可选"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">自动执行</div>
            <Select
              v-model:value="form.autoExecute"
              class="w-full"
              :options="autoExecuteOptions"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">回调</div>
            <Input v-model:value="form.callback" placeholder="可选" />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">前置拦截器</div>
            <Select
              v-model:value="form.preInterceptors"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
              :options="
                optionsWithCurrent(preInterceptorOptions, form.preInterceptors)
              "
              placeholder="选择前置拦截器"
            />
          </div>
          <div>
            <div class="mb-1 text-13px text-gray-500">后置拦截器</div>
            <Select
              v-model:value="form.postInterceptors"
              class="w-full"
              show-search
              allow-clear
              option-filter-prop="label"
              :options="
                optionsWithCurrent(
                  postInterceptorOptions,
                  form.postInterceptors,
                )
              "
              placeholder="选择后置拦截器"
            />
          </div>
        </div>
      </TabPane>
    </Tabs>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button @click="visible = false">取消</Button>
        <Button type="primary" @click="save">保存</Button>
      </div>
    </template>
  </Drawer>
</template>
