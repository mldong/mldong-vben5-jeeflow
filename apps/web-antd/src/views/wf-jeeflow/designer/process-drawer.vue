<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import {
  Button,
  Drawer,
  Input,
  message,
  Modal,
  Radio,
  Select,
  Switch,
} from 'ant-design-vue';

import { devSchemaGetByTableName } from '#/api/dev/schema';
import { getByDictType } from '#/api/sys/dict';
import { FormDesigner } from '#/components/form-designer';

const router = useRouter();

const visible = ref(false);
const lf = ref<any>(null);
const form = ref<Record<string, any>>({});
const showSchemaModal = ref(false);
const schemaRecord = ref<any>({});
const typeOptions = ref<Array<{ label: string; value: string }>>([]);
const preInterceptorOptions = ref<Array<{ label: string; value: string }>>([]);
const postInterceptorOptions = ref<Array<{ label: string; value: string }>>([]);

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

onMounted(async () => {
  const [types, pre, post] = await Promise.all([
    loadDict('wf_process_type'),
    loadDict('wf_flow_interceptor_pre_process'),
    loadDict('wf_flow_interceptor_post_process'),
  ]);
  typeOptions.value = types;
  preInterceptorOptions.value = pre;
  postInterceptorOptions.value = post;
});

function open(lfInstance: any) {
  lf.value = lfInstance;
  const gm = lfInstance?.graphModel ?? {};
  form.value = {
    name: gm.name ?? '',
    displayName: gm.displayName ?? '',
    type: gm.type ?? '',
    instanceUrl: gm.instanceUrl ?? '',
    expireTime: gm.expireTime ?? '',
    enableFieldPerm: Number(gm.enableFieldPerm ?? 0),
    instanceNoClass: gm.instanceNoClass ?? '',
    preInterceptors: gm.preInterceptors ?? '',
    postInterceptors: gm.postInterceptors ?? '',
    relTableName: gm.relTableName ?? '',
    persistMode: gm.persistMode ?? 'ARCHIVE',
    selectUserOnInitiate: Number(gm.selectUserOnInitiate ?? 0),
    selectUserApi: gm.selectUserApi ?? '',
    enableCcActors: Number(gm.enableCcActors ?? 0),
    enableApplyReason: Number(gm.enableApplyReason ?? 0),
    enableAttachment: Number(gm.enableAttachment ?? 0),
    remark: gm.remark ?? '',
  };
  showSchemaModal.value = false;
  visible.value = true;
}

function save() {
  const graphModel = lf.value?.graphModel;
  if (!graphModel) return;
  const next: Record<string, any> = {
    name: form.value.name,
    displayName: form.value.displayName,
    type: form.value.type,
    persistMode: form.value.persistMode || 'ARCHIVE',
    enableFieldPerm: Number(form.value.enableFieldPerm) || 0,
    selectUserOnInitiate: Number(form.value.selectUserOnInitiate) || 0,
    enableCcActors: Number(form.value.enableCcActors) || 0,
    enableApplyReason: Number(form.value.enableApplyReason) || 0,
    enableAttachment: Number(form.value.enableAttachment) || 0,
  };
  for (const key of [
    'instanceUrl',
    'expireTime',
    'instanceNoClass',
    'preInterceptors',
    'postInterceptors',
    'relTableName',
    'remark',
  ]) {
    if (form.value[key]) next[key] = form.value[key];
  }
  if (
    Number(form.value.selectUserOnInitiate) === 1 &&
    form.value.selectUserApi
  ) {
    next.selectUserApi = form.value.selectUserApi;
  }
  Object.assign(graphModel, next);
  graphModel.eventCenter?.emit('update:graphModel', graphModel);
  visible.value = false;
}

const wfFormOptions: Array<{ label: string; value: string }> = [];
const wfFormModules = import.meta.glob('../../../**/wf-form/*.vue', {
  eager: true,
}) as Record<string, any>;
Object.entries(wfFormModules).forEach(([path, mod]) => {
  const def = mod?.default ?? {};
  if (path.includes('-ignore') || !def.name) return;
  wfFormOptions.push({
    label: String(def.title ?? def.name),
    value: String(def.name),
  });
});

const schemaFormOptions = [
  { label: '元数据表单（SchemaWfForm）', value: 'SchemaWfForm' },
  ...wfFormOptions,
];
const isSchemaForm = computed(() => form.value.instanceUrl === 'SchemaWfForm');

function optionsWithCurrent(
  options: Array<{ label: string; value: string }>,
  current: string,
) {
  if (!current || options.some((item) => item.value === current))
    return options;
  return [...options, { label: current, value: current }];
}

function openSchemaDesigner(schema?: any) {
  const gm = lf.value?.graphModel;
  if (!gm) return;
  const base = schema ?? gm.__schema__;
  schemaRecord.value = base
    ? // schema 是响应式 Proxy，structuredClone 会抛 DataCloneError
      // eslint-disable-next-line unicorn/prefer-structured-clone
      JSON.parse(JSON.stringify(base))
    : {
        name: gm.displayName || gm.name || '流程表单',
        tableName: gm.name,
        remark: '',
        ext: { layout: 'horizontal', labelWidth: 100 },
        columns: [],
      };
  visible.value = false;
  showSchemaModal.value = true;
}

watch(showSchemaModal, (open) => {
  if (!open) visible.value = true;
});

function onSchemaSave(schema: any) {
  const gm = lf.value?.graphModel;
  if (!gm) return;
  gm.__schema__ = schema;
  gm.eventCenter?.emit('update:graphModel', gm);
  message.success('已保存到流程表单');
}

const AUDIT_KEYS = new Set([
  'createTime',
  'createUser',
  'id',
  'isDeleted',
  'schemaGroup',
  'schemaId',
  'updateTime',
  'updateUser',
  'variable',
]);

function cleanModelSchema(data: any) {
  const rest: Record<string, any> = Object.fromEntries(
    Object.entries(data ?? {}).filter(([key]) => !AUDIT_KEYS.has(key)),
  );
  rest.columns = (data?.columns ?? []).map((col: any) =>
    Object.fromEntries(
      Object.entries(col ?? {}).filter(([key]) => !AUDIT_KEYS.has(key)),
    ),
  );
  return rest;
}

async function importFromModel() {
  const tableName = lf.value?.graphModel?.name;
  if (!tableName) {
    message.warning('请先填写流程编码');
    return;
  }
  try {
    const data = await devSchemaGetByTableName({ tableName });
    if (!data) {
      message.warning('未找到数据模型');
      return;
    }
    openSchemaDesigner(cleanModelSchema(data));
  } catch {
    message.error('查询数据模型失败');
  }
}

async function goToSchemaDesigner() {
  const tableName = lf.value?.graphModel?.name;
  if (!tableName) {
    message.warning('请先填写流程编码');
    return;
  }
  try {
    const data: any = await devSchemaGetByTableName({ tableName });
    if (!data?.id) {
      message.warning('未找到数据模型，请先在表单管理中创建');
      return;
    }
    const { href } = router.resolve({
      path: '/dev/schema/designer',
      query: { id: data.id },
    });
    window.open(href, '_blank');
  } catch {
    message.error('查询数据模型失败');
  }
}

defineExpose({ open });
</script>

<template>
  <Drawer
    v-model:open="visible"
    title="流程属性"
    width="40%"
    :z-index="2100"
    :mask-closable="true"
  >
    <div class="space-y-4">
      <div>
        <div class="mb-1 text-13px text-gray-500">流程编码</div>
        <Input v-model:value="form.name" placeholder="唯一编码，如 leave" />
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">显示名称</div>
        <Input v-model:value="form.displayName" placeholder="如：请假申请" />
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">流程分类</div>
        <Select
          v-model:value="form.type"
          class="w-full"
          allow-clear
          :options="typeOptions"
        />
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">业务表单</div>
        <Select
          v-model:value="form.instanceUrl"
          class="w-full"
          show-search
          allow-clear
          option-filter-prop="label"
          :options="optionsWithCurrent(schemaFormOptions, form.instanceUrl)"
          placeholder="选择业务表单"
        />
      </div>
      <div v-if="isSchemaForm" class="flex flex-wrap gap-2">
        <Button type="primary" size="small" @click="openSchemaDesigner()">
          设计表单
        </Button>
        <Button size="small" @click="importFromModel">从数据模型导入</Button>
        <Button size="small" @click="goToSchemaDesigner">打开表单设计页</Button>
      </div>
      <div v-else-if="form.instanceUrl" class="text-12px text-gray-400">
        自定义 .vue 表单由宿主注册后按表单 key 渲染，此处只保存表单 key。
      </div>
      <div v-else class="text-12px text-gray-400">
        选择 SchemaWfForm 后可直接设计流程表单，或从已有数据模型导入。
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">期待完成时间变量</div>
        <Input v-model:value="form.expireTime" placeholder="变量 key，可选" />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-13px text-gray-500">启用字段权限</span>
        <Switch
          :checked="form.enableFieldPerm === 1"
          @change="(v: any) => (form.enableFieldPerm = v ? 1 : 0)"
        />
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">实例编号生成类</div>
        <Input
          v-model:value="form.instanceNoClass"
          placeholder="可选，引擎预留"
        />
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
            optionsWithCurrent(postInterceptorOptions, form.postInterceptors)
          "
          placeholder="选择后置拦截器"
        />
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">关联业务表</div>
        <Input
          v-model:value="form.relTableName"
          placeholder="缺省回落流程编码"
        />
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">持久化模式</div>
        <Radio.Group v-model:value="form.persistMode">
          <Radio.Button value="ARCHIVE">结束归档</Radio.Button>
          <Radio.Button value="SYNC">同步演进</Radio.Button>
        </Radio.Group>
      </div>
      <div class="flex items-center justify-between">
        <span class="text-13px text-gray-500">发起时选择处理人</span>
        <Switch
          :checked="form.selectUserOnInitiate === 1"
          @change="(v: any) => (form.selectUserOnInitiate = v ? 1 : 0)"
        />
      </div>
      <div v-if="form.selectUserOnInitiate === 1">
        <div class="mb-1 text-13px text-gray-500">选人接口标识</div>
        <Input
          v-model:value="form.selectUserApi"
          placeholder="前端提示用，如 sysUserSelect"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-13px text-gray-500">发起页抄送开关</span>
        <Switch
          :checked="form.enableCcActors === 1"
          @change="(v: any) => (form.enableCcActors = v ? 1 : 0)"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-13px text-gray-500">发起页申请理由</span>
        <Switch
          :checked="form.enableApplyReason === 1"
          @change="(v: any) => (form.enableApplyReason = v ? 1 : 0)"
        />
      </div>
      <div class="flex items-center justify-between">
        <span class="text-13px text-gray-500">发起页附件开关</span>
        <Switch
          :checked="form.enableAttachment === 1"
          @change="(v: any) => (form.enableAttachment = v ? 1 : 0)"
        />
      </div>
      <div>
        <div class="mb-1 text-13px text-gray-500">备注</div>
        <Input.TextArea v-model:value="form.remark" :rows="3" />
      </div>
    </div>
    <template #footer>
      <div class="flex justify-end gap-2">
        <Button @click="visible = false">取消</Button>
        <Button type="primary" @click="save">保存</Button>
      </div>
    </template>
  </Drawer>

  <Modal
    v-model:open="showSchemaModal"
    title="表单设计器"
    width="calc(100vw - 24px)"
    :style="{ top: '12px', paddingBottom: 0 }"
    :mask-closable="false"
    :destroy-on-close="true"
  >
    <div style="height: calc(100vh - 150px)">
      <FormDesigner v-model:record="schemaRecord" @save="onSchemaSave" />
    </div>
    <template #footer>
      <Button @click="showSchemaModal = false">关闭</Button>
    </template>
  </Modal>
</template>
