<script setup lang="ts">
import type { VbenFormSchema } from '#/adapter/form';

import { computed, nextTick, watch } from 'vue';

import { useJeeflowUi } from '@mldong/jeeflow-ui';

import { useVbenForm } from '#/adapter/form';
import { FormDescription } from '#/components/form-description';

defineOptions({ name: 'VbenSchemaForm' });

const props = withDefaults(
  defineProps<{
    emptyHint?: string;
    fieldLabels?: Record<string, string>;
    fieldPrefix?: string;
    permissions?: Record<string, number>;
    readonly?: boolean;
    schema?: null | {
      columns: Array<Record<string, any>>;
      layout?: string;
    };
    view?: boolean;
  }>(),
  {
    schema: null,
    fieldLabels: () => ({}),
    permissions: () => ({}),
    readonly: false,
    view: false,
    fieldPrefix: 'f_',
    emptyHint: '',
  },
);
const model = defineModel<Record<string, any>>({ default: () => ({}) });
const { adapters } = useJeeflowUi();

const FIELD_PREFIX_RE = /^(f_|tf_)/;

function bareName(name: string) {
  return name.replace(FIELD_PREFIX_RE, '');
}

function prefixedName(name: string) {
  return FIELD_PREFIX_RE.test(name) ? name : `${props.fieldPrefix}${name}`;
}

function permOf(name: string) {
  const bare = bareName(name);
  const value =
    props.permissions[name] ??
    props.permissions[bare] ??
    props.permissions[`${props.fieldPrefix}${bare}`];
  return Number(value ?? 2);
}

function isHidden(col: Record<string, any>) {
  if (permOf(String(col.fieldName)) === 3) return true;
  const ext = col.ext ?? {};
  return props.view ? ext.viewHide === 1 : ext.editHide === 1;
}

function dictCodeOf(col: Record<string, any>) {
  return String(col.ext?.dictCode || col.ext?.code || col.ext?.dictType || '');
}

function mapComponent(component: unknown) {
  const c = String(component || 'Input').toLowerCase();
  if (c === 'inputnumber' || c === 'number') return 'InputNumber';
  if (c === 'datepicker' || c === 'date') return 'DatePicker';
  if (c === 'datetimepicker' || c === 'datetime') return 'DatePicker';
  if (c === 'textarea') return 'Textarea';
  if (c === 'select') return 'Select';
  if (c === 'radio') return 'RadioGroup';
  if (c === 'apidict' || c === 'apiselect') return 'ApiSelect';
  if (c === 'upload') return 'Upload';
  return 'Input';
}

function spanClass(span: unknown) {
  const n = Number(span);
  const cols = !n || n >= 24 ? 12 : Math.max(1, Math.round(n / 2));
  return `md:col-span-${cols} sm:col-span-1`;
}

function toField(col: Record<string, any>): null | VbenFormSchema {
  if (!col?.fieldName || isHidden(col)) return null;
  const fieldName = prefixedName(String(col.fieldName));
  const ext = col.ext ?? {};
  if (props.view) {
    const value = model.value[fieldName];
    if (value === '' || value == null) return null;
  }
  const component = mapComponent(col.component);
  const componentProps: Record<string, any> = {};
  if (ext.placeholder) componentProps.placeholder = ext.placeholder;
  if (props.readonly || permOf(fieldName) === 1) componentProps.disabled = true;
  if (
    String(col.component || '')
      .toLowerCase()
      .includes('datetime')
  ) {
    componentProps.showTime = true;
  }
  if (Array.isArray(ext.options) && ext.options.length > 0) {
    componentProps.options = ext.options;
  }
  const useDictApi = component === 'ApiSelect' && !componentProps.options;
  if (useDictApi) {
    const code = dictCodeOf(col);
    componentProps.api = async () => {
      if (!code) return [];
      return (await adapters.getDict?.(code)) ?? [];
    };
  }
  const field: VbenFormSchema = {
    fieldName,
    label: String(
      col.remark ||
        props.fieldLabels[fieldName] ||
        props.fieldLabels[bareName(fieldName)] ||
        bareName(fieldName),
    ),
    component: (useDictApi ? 'ApiSelect' : component) as any,
    componentProps,
    formItemClass: spanClass(ext.span),
  } as VbenFormSchema;
  if (ext.required === 1 || ext.required === true || ext.required === '1') {
    field.rules = 'required';
  }
  return field;
}

const fields = computed<VbenFormSchema[]>(() =>
  (props.schema?.columns ?? [])
    .map((col) => toField(col))
    .filter((field): field is VbenFormSchema => field !== null),
);

const formOptions = computed(() => ({
  showDefaultActions: false,
  layout: 'horizontal' as const,
  wrapperClass: 'grid grid-cols-1 md:grid-cols-12 gap-x-4',
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1',
  },
  schema: fields.value,
}));

let applying = false;

function onValuesChange(values: Record<string, any>) {
  if (applying) return;
  const next = { ...model.value, ...values };
  if (JSON.stringify(next) === JSON.stringify(model.value)) return;
  model.value = next;
}

const [BasicForm, formApi] = useVbenForm({
  ...formOptions.value,
  handleValuesChange: onValuesChange,
});

watch(
  formOptions,
  (options) => {
    formApi.setState(options);
    applying = true;
    formApi.setValues(model.value ?? {}, false);
    nextTick(() => {
      applying = false;
    });
  },
  { deep: true },
);

watch(
  model,
  (value) => {
    if (applying) return;
    applying = true;
    formApi.setValues(value ?? {}, false);
    nextTick(() => {
      applying = false;
    });
  },
  { deep: true, immediate: true },
);

async function validate() {
  if (props.view || props.readonly) return null;
  try {
    const result = await formApi.validate();
    if (result?.valid === false) {
      const errors = result.errors ?? {};
      const first = Object.values(errors)[0];
      if (Array.isArray(first)) return String(first[0] ?? '请完善表单');
      return first ? String(first) : '请完善表单';
    }
    return null;
  } catch (error) {
    return (error as Error)?.message || '请完善表单';
  }
}

const detailKey = computed(() =>
  fields.value.map((f) => f.fieldName).join('|'),
);

defineExpose({ validate, getFormApi: () => formApi });
</script>

<template>
  <div class="jf-vben-schema-form">
    <div
      v-if="fields.length === 0"
      class="table-not-exist"
      style="padding: 8px 0"
    >
      {{ emptyHint || '暂无表单字段' }}
    </div>
    <template v-else>
      <FormDescription
        v-if="view"
        :key="detailKey"
        :data="model"
        :form-options="formOptions"
      />
      <BasicForm v-else />
    </template>
  </div>
</template>
