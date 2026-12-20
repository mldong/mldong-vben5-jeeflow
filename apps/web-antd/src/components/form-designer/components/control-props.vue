<script setup lang="ts">
import type { PropType } from 'vue';

import { computed, nextTick, onMounted, ref, watch } from 'vue';

import { useVbenForm, z } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { Collapse, CollapsePanel, TabPane, Tabs } from 'ant-design-vue';

import {
  componentSelectOptions,
  formComponentData,
} from '#/views/dev/schema-field/data';

import { findConditionConflicts } from '../utils/form-designer-fields';
import { createFormDesignerHandleValuesChange } from '../utils/form-designer-props';
import ComponentProps from './component-props.vue';

const props = defineProps({
  value: {
    type: Object,
    default: () => ({}),
  },
  currentIndex: {
    type: Number,
    default: -1,
  },
  revision: {
    type: Number,
    default: 0,
  },
  // 当前字段远程接口最近一次请求失败的地址与原因
  apiIssue: {
    type: Object as PropType<{ api: string; reason: string }>,
    default: undefined,
  },
});

const emits = defineEmits(['update:value']);

// 标记是否正在 setValues，防止 handleValuesChange 误触发
const isSettingValues = ref(false);
const activeTab = ref('props');
const advancedKeys = ref<string[]>(['database']);

const columns = computed<any[]>(() => props.value?.columns || []);

const currentRow = computed({
  get() {
    if (props.currentIndex >= 0) {
      return columns.value[props.currentIndex] || {};
    }
    return {};
  },
  set(val: any) {
    if (
      val &&
      Object.keys(val).length > 0 &&
      props.currentIndex >= 0 &&
      props.value?.columns
    ) {
      const oldRow = props.value.columns[props.currentIndex] || {};
      const nextColumns = [...props.value.columns];
      nextColumns[props.currentIndex] = {
        ...oldRow,
        ...val,
      };
      emits('update:value', {
        ...props.value,
        columns: nextColumns,
      });
    }
  },
});

const componentHasProps = computed(() => {
  const item = formComponentData.find(
    (i) => i.value === currentRow.value.component,
  );
  return (item?.props?.length ?? 0) > 0;
});

const ruleKind = computed(() => {
  const component = currentRow.value.component;
  if (TEXT_RULE_COMPONENTS.has(component)) return 'text';
  if (component === 'InputNumber') return 'number';
  return undefined;
});

const updateCurrentRow = (patch: Record<string, any>) => {
  currentRow.value = { ...currentRow.value, ...patch };
};

const yesNoField = (fieldName: string, label: string, extra: any = {}) => ({
  fieldName,
  label,
  component: 'ApiDict',
  defaultValue: 0,
  formItemClass: 'col-span-1',
  componentProps: { isBtn: true, code: 'yes_no', renderType: 'RadioGroup' },
  ...extra,
});

const inputField = (fieldName: string, label: string, extra: any = {}) => ({
  fieldName,
  label,
  component: 'Input',
  componentProps: {
    placeholder: $t('common.pleaseInput', { field: label }),
    allowClear: true,
  },
  ...extra,
});

const spanOptions = [
  { label: $t('dev.designer.spanFull'), value: 24 },
  { label: $t('dev.designer.spanHalf'), value: 12 },
  { label: $t('dev.designer.spanThird'), value: 8 },
  { label: $t('dev.designer.spanQuarter'), value: 6 },
  { label: $t('dev.designer.spanSixth'), value: 4 },
];

const basicSchema = [
  inputField('remark', $t('dev.designer.displayName'), {
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.displayName'),
      }),
    },
  }),
  inputField('fieldName', $t('dev.designer.bindField'), {
    help: $t('dev.designer.bindFieldHelp'),
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.bindField'),
      }),
    },
  }),
  {
    fieldName: 'component',
    label: $t('dev.designer.componentType'),
    component: 'Select',
    defaultValue: 'Input',
    componentProps: {
      class: 'w-full',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.componentType'),
      }),
      options: componentSelectOptions,
      showSearch: true,
    },
  },
];

const inputSchema = [
  inputField('ext.placeholder', $t('dev.designer.placeholderText'), {
    formItemClass: 'col-span-2',
  }),
  {
    fieldName: 'defaultValue',
    label: $t('dev.designer.defaultValue'),
    component: 'Textarea',
    formItemClass: 'col-span-2',
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.defaultValue'),
      }),
      allowClear: true,
      autoSize: { minRows: 1, maxRows: 4 },
    },
  },
  yesNoField('ext.required', $t('dev.designer.required')),
];

const numberField = (fieldName: string, label: string, extra: any = {}) => ({
  fieldName,
  label,
  component: 'InputNumber',
  formItemClass: 'col-span-1',
  componentProps: {
    class: 'w-full',
    placeholder: $t('common.pleaseInput', { field: label }),
  },
  ...extra,
});

const TEXT_RULE_COMPONENTS = new Set(['Input', 'InputPassword', 'Textarea']);

const textRuleSchema = [
  numberField('ext.minLength', $t('dev.designer.minLength'), {
    componentProps: { class: 'w-full', min: 0, precision: 0 },
  }),
  numberField('ext.maxLength', $t('dev.designer.maxLength'), {
    componentProps: { class: 'w-full', min: 1, precision: 0 },
  }),
  inputField('ext.pattern', $t('dev.designer.pattern'), {
    formItemClass: 'col-span-2',
    help: $t('dev.designer.patternHelp'),
    componentProps: {
      allowClear: true,
      placeholder: String.raw`^1[3-9]\d{9}$`,
    },
    rules: z
      .string()
      .refine(
        (v) => {
          if (!v) return true;
          try {
            return new RegExp(v) instanceof RegExp;
          } catch {
            return false;
          }
        },
        { message: $t('dev.designer.patternInvalidRegex') },
      )
      .nullish(),
  }),
  inputField('ext.patternMessage', $t('dev.designer.patternMessage'), {
    formItemClass: 'col-span-2',
  }),
  {
    fieldName: 'ext.equalFieldName',
    label: $t('dev.designer.equalFieldName'),
    component: 'Select',
    formItemClass: 'col-span-2',
    componentProps: {
      class: 'w-full',
      allowClear: true,
      showSearch: true,
      optionFilterProp: 'label',
      options: [],
    },
  },
];

const numberRuleSchema = [
  numberField('ext.min', $t('dev.designer.minValue')),
  numberField('ext.max', $t('dev.designer.maxValue')),
];

const layoutSchema = [
  {
    fieldName: 'ext.span',
    label: $t('dev.designer.fieldWidth'),
    component: 'Select',
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      options: spanOptions,
    },
  },
  inputField('ext.labelWidth', $t('dev.designer.labelWidth'), {
    formItemClass: 'col-span-1',
  }),
];

const helpSchema = [
  inputField('ext.help', $t('dev.designer.help')),
  inputField('ext.description', $t('dev.designer.description')),
];

const linkageSchema = [
  {
    fieldName: 'ext.controlledFieldName',
    label: $t('dev.designer.controlField'),
    component: 'Select',
    help: $t('dev.designer.controlFieldHelp'),
    componentProps: {
      class: 'w-full',
      allowClear: true,
      showSearch: true,
      optionFilterProp: 'label',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.controlField'),
      }),
      options: [],
    },
  },
  {
    fieldName: 'ext.controlledFieldValue',
    label: $t('dev.designer.controlValues'),
    component: 'Select',
    help: $t('dev.designer.controlValuesHelp'),
    componentProps: {
      class: 'w-full',
      mode: 'tags',
      showSearch: true,
      tokenSeparators: [','],
      placeholder: $t('dev.designer.controlValuesPlaceholder'),
      options: [],
    },
    dependencies: {
      triggerFields: ['ext.controlledFieldName'],
      disabled(values: any) {
        return !values?.ext?.controlledFieldName;
      },
    },
  },
];

const databaseSchema = [
  {
    fieldName: 'dataType',
    label: $t('dev.designer.dataType'),
    component: 'ApiDict',
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      code: 'dev_schema_field_data_type',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.dataType'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'fieldSize',
    label: $t('dev.designer.fieldSize'),
    component: 'InputNumber',
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.fieldSize'),
      }),
    },
  },
  yesNoField('isPrimary', $t('dev.designer.isPrimary')),
  yesNoField('nullable', $t('dev.designer.nullable'), { defaultValue: 1 }),
];

const searchVisible = {
  triggerFields: ['ext.search'],
  if(values: any) {
    return values?.ext?.search === 1;
  },
};

const querySchema = [
  yesNoField('ext.search', $t('dev.designer.searchable')),
  yesNoField('ext.listHide', $t('dev.designer.listHide')),
  {
    fieldName: 'ext.searchType',
    label: $t('dev.designer.searchType'),
    component: 'Select',
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      allowClear: true,
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.searchType'),
      }),
      options: [
        { label: $t('dev.designer.searchTypeEq'), value: 'EQ' },
        { label: $t('dev.designer.searchTypeIn'), value: 'IN' },
        { label: $t('dev.designer.searchTypeLike'), value: 'LIKE' },
        { label: $t('dev.designer.searchTypeBt'), value: 'BT' },
      ],
    },
    dependencies: searchVisible,
  },
  {
    fieldName: 'ext.searchSpan',
    label: $t('dev.designer.searchSpan'),
    component: 'InputNumber',
    formItemClass: 'col-span-1',
    componentProps: {
      class: 'w-full',
      min: 1,
      max: 24,
      placeholder: $t('dev.designer.searchSpanPlaceholder'),
    },
    dependencies: searchVisible,
  },
  inputField('ext.searchLabelWidth', $t('dev.designer.searchLabelWidth'), {
    formItemClass: 'col-span-2',
  }),
  inputField('ext.width', $t('dev.designer.columnWidth'), {
    formItemClass: 'col-span-1',
  }),
  inputField('ext.minWidth', $t('dev.designer.columnMinWidth'), {
    formItemClass: 'col-span-1',
  }),
];

const sceneSchema = [
  yesNoField('ext.addHide', $t('dev.designer.addHide')),
  yesNoField('ext.editHide', $t('dev.designer.editHide')),
  yesNoField('ext.viewHide', $t('dev.designer.viewHide')),
  yesNoField('ext.addDisabled', $t('dev.designer.addDisabled')),
  yesNoField('ext.editDisabled', $t('dev.designer.editDisabled')),
];

const storageSchema = [
  {
    fieldName: 'ext.storageType',
    label: $t('dev.designer.storageType'),
    component: 'ApiDict',
    componentProps: {
      code: 'dev_schema_field_storage_type',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.storageType'),
      }),
      allowClear: true,
    },
  },
  {
    fieldName: 'ext.excelColumnHandlerType',
    label: $t('dev.designer.excelColumnHandlerType'),
    component: 'ApiDict',
    componentProps: {
      code: 'excel_column_handler',
      placeholder: $t('common.pleaseSelect', {
        field: $t('dev.designer.excelColumnHandlerType'),
      }),
      allowClear: true,
    },
  },
];

const otherSchema = [
  {
    fieldName: 'ext.memorandum',
    label: $t('dev.designer.memorandum'),
    component: 'Textarea',
    help: $t('dev.designer.memorandumHelp'),
    componentProps: {
      placeholder: $t('common.pleaseInput', {
        field: $t('dev.designer.memorandum'),
      }),
      allowClear: true,
    },
  },
  inputField('ext.tableAlias', $t('dev.designer.tableAlias'), {
    help: $t('dev.designer.tableAliasHelp'),
  }),
];

const handleValuesChange = createFormDesignerHandleValuesChange({
  emit: emits as (event: string, ...args: any[]) => void,
  props,
  currentRow,
  isSettingValues,
});

const createForm = (schema: any[], twoColumns = false) =>
  useVbenForm({
    showDefaultActions: false,
    layout: 'vertical',
    wrapperClass: twoColumns ? 'grid grid-cols-2 gap-x-2' : 'grid grid-cols-1',
    commonConfig: {
      formItemClass: twoColumns ? 'col-span-2 px-1 pb-1' : 'px-1 pb-1',
    },
    handleValuesChange,
    schema,
  });

const [BasicForm, basicFormApi] = createForm(basicSchema);
const [InputForm, inputFormApi] = createForm(inputSchema, true);
const [TextRuleForm, textRuleFormApi] = createForm(textRuleSchema, true);
const [NumberRuleForm, numberRuleFormApi] = createForm(numberRuleSchema, true);
const [LayoutForm, layoutFormApi] = createForm(layoutSchema, true);
const [HelpForm, helpFormApi] = createForm(helpSchema);
const [DatabaseForm, databaseFormApi] = createForm(databaseSchema, true);
const [QueryForm, queryFormApi] = createForm(querySchema, true);
const [SceneForm, sceneFormApi] = createForm(sceneSchema, true);
const [StorageForm, storageFormApi] = createForm(storageSchema);
const [OtherForm, otherFormApi] = createForm(otherSchema);

// ==================== 联动：控制字段与目标值 ====================
const splitValues = (value: any): string[] => {
  if (Array.isArray(value)) return value.map(String);
  if (value === undefined || value === null || value === '') return [];
  return String(value)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};

const columnLabel = (col: any) =>
  col?.remark ? `${col.remark} · ${col.fieldName}` : col?.fieldName || '';

const controllerOptions = computed(() => {
  const seen = new Set<string>();
  return columns.value
    .filter((col, index) => {
      if (index === props.currentIndex || !col?.fieldName) return false;
      if (col.fieldName === currentRow.value.fieldName) return false;
      if (seen.has(col.fieldName)) return false;
      seen.add(col.fieldName);
      return true;
    })
    .map((col) => ({ label: columnLabel(col), value: col.fieldName }));
});

const valueOptionsOf = (fieldName?: string) => {
  const col = columns.value.find((c) => c?.fieldName === fieldName);
  const options = col?.ext?.[`${col?.component}_options`];
  if (!Array.isArray(options)) return [];
  return options
    .filter((o: any) => o && o.value !== undefined && o.value !== null)
    .map((o: any) => ({
      label: o.label ?? String(o.value),
      value: String(o.value),
    }));
};

const [LinkageForm, linkageFormApi] = useVbenForm({
  showDefaultActions: false,
  layout: 'vertical',
  commonConfig: { formItemClass: 'px-1 pb-1' },
  async handleValuesChange(
    values: Record<string, any>,
    fieldsChanged: string[],
  ) {
    if (isSettingValues.value || props.currentIndex < 0) return;
    const name = values.ext?.controlledFieldName || undefined;
    const controllerChanged = fieldsChanged.includes('ext.controlledFieldName');
    const selected =
      name && !controllerChanged
        ? splitValues(values.ext?.controlledFieldValue)
        : [];
    currentRow.value = {
      ...currentRow.value,
      ext: {
        ...currentRow.value.ext,
        controlledFieldName: name,
        controlledFieldValue:
          selected.length > 0 ? selected.join(',') : undefined,
      },
    };
    if (controllerChanged) {
      refreshLinkageOptions(name);
      isSettingValues.value = true;
      await linkageFormApi.setFieldValue('ext.controlledFieldValue', []);
      await nextTick();
      isSettingValues.value = false;
    }
  },
  schema: linkageSchema,
});

const refreshLinkageOptions = (fieldName?: string) => {
  textRuleFormApi.updateSchema([
    {
      fieldName: 'ext.equalFieldName',
      componentProps: { options: controllerOptions.value },
    },
  ]);
  linkageFormApi.updateSchema([
    {
      fieldName: 'ext.controlledFieldName',
      componentProps: { options: controllerOptions.value },
    },
    {
      fieldName: 'ext.controlledFieldValue',
      componentProps: { options: valueOptionsOf(fieldName) },
    },
  ]);
};

const conditionText = (col: any) => {
  const name = col?.ext?.controlledFieldName;
  if (!name) return $t('dev.designer.noDisplayCondition');
  const controller = columns.value.find((c) => c?.fieldName === name);
  const values = splitValues(col.ext.controlledFieldValue);
  return $t('dev.designer.displayConditionText', {
    field: controller?.remark || name,
    values: values.length > 0 ? values.join(' / ') : '-',
  });
};

const sameNameColumns = computed(() => {
  const fieldName = currentRow.value.fieldName;
  if (!fieldName) return [];
  return columns.value
    .map((col, index) => ({ col, index }))
    .filter(
      ({ col, index }) =>
        index !== props.currentIndex && col?.fieldName === fieldName,
    );
});

const sameNameUnconditioned = computed(
  () =>
    !currentRow.value.ext?.controlledFieldName ||
    splitValues(currentRow.value.ext?.controlledFieldValue).length === 0 ||
    sameNameColumns.value.some(
      ({ col }) =>
        !col.ext?.controlledFieldName ||
        splitValues(col.ext?.controlledFieldValue).length === 0,
    ),
);

// 与当前控件受同一字段控制且命中值重叠的同名控件
const currentConflicts = computed(() =>
  findConditionConflicts(columns.value)
    .filter((c) => c.indexes.includes(props.currentIndex))
    .map((c) => {
      const other =
        c.indexes[0] === props.currentIndex ? c.indexes[1] : c.indexes[0];
      const col = columns.value[other];
      return {
        index: other,
        label: col?.remark || col?.fieldName,
        values: c.values.join(' / '),
      };
    }),
);

// ==================== 回显 ====================
const standardFormApis = [
  basicFormApi,
  inputFormApi,
  textRuleFormApi,
  numberRuleFormApi,
  layoutFormApi,
  helpFormApi,
  databaseFormApi,
  queryFormApi,
  sceneFormApi,
  storageFormApi,
  otherFormApi,
];

let refreshVersion = 0;
const refreshForms = async () => {
  const version = ++refreshVersion;
  const row = currentRow.value;
  isSettingValues.value = true;
  await Promise.all([
    ...standardFormApis.map((api) => api.resetForm()),
    linkageFormApi.resetForm(),
  ]);
  if (version !== refreshVersion) return;
  await Promise.all([
    ...standardFormApis.map((api) => api.setValues(row)),
    linkageFormApi.setValues({
      ext: {
        controlledFieldName: row.ext?.controlledFieldName || undefined,
        controlledFieldValue: splitValues(row.ext?.controlledFieldValue),
      },
    }),
  ]);
  await nextTick();
  if (version !== refreshVersion) return;
  isSettingValues.value = false;
  refreshLinkageOptions(row.ext?.controlledFieldName);
};

onMounted(() => {
  if (props.currentIndex >= 0) refreshForms();
});
watch(
  [
    () => props.currentIndex,
    () => currentRow.value.component,
    () => columns.value.length,
    () => props.revision,
  ],
  () => {
    if (props.currentIndex >= 0) refreshForms();
  },
  { flush: 'post' },
);
// 其他字段改名、增删后，控制字段候选项随之刷新
watch(
  () => columns.value.map((c) => `${c?.fieldName}|${c?.remark}`).join(','),
  () => {
    if (props.currentIndex >= 0) {
      refreshLinkageOptions(currentRow.value.ext?.controlledFieldName);
    }
  },
);
</script>
<template>
  <div v-if="props.currentIndex >= 0" class="m-control-props h-full">
    <Tabs v-model:active-key="activeTab" class="h-full" :tab-bar-gutter="0">
      <TabPane key="props" :tab="$t('dev.designer.propsTab')" force-render>
        <section class="m-props-section">
          <div class="m-props-section-title">
            {{ $t('dev.designer.basicInfo') }}
          </div>
          <BasicForm />
        </section>
        <section class="m-props-section">
          <div class="m-props-section-title">
            {{ $t('dev.designer.inputSettings') }}
          </div>
          <InputForm />
        </section>
        <section v-show="ruleKind" class="m-props-section">
          <div class="m-props-section-title">
            {{ $t('dev.designer.validationRules') }}
          </div>
          <TextRuleForm v-show="ruleKind === 'text'" />
          <NumberRuleForm v-show="ruleKind === 'number'" />
        </section>
        <section v-if="componentHasProps" class="m-props-section">
          <div class="m-props-section-title">
            {{ $t('dev.designer.componentSettings') }}
          </div>
          <div v-if="apiIssue" class="m-props-notice m-props-notice-warn">
            {{ $t('dev.designer.fieldApiIssue', apiIssue) }}
          </div>
          <ComponentProps
            :value="props.value"
            :current-index="props.currentIndex"
            :revision="props.revision"
            @update:value="(v: any) => emits('update:value', v)"
          />
        </section>
        <slot
          name="field-extra"
          :column="currentRow"
          :index="props.currentIndex"
          :update="updateCurrentRow"
        ></slot>
        <section class="m-props-section">
          <div class="m-props-section-title">
            {{ $t('dev.designer.layoutSection') }}
          </div>
          <LayoutForm />
        </section>
        <Collapse :bordered="false" ghost>
          <CollapsePanel
            key="help"
            :header="$t('dev.designer.helpAndDescription')"
            force-render
          >
            <HelpForm />
          </CollapsePanel>
        </Collapse>
      </TabPane>
      <TabPane key="linkage" :tab="$t('dev.designer.linkageTab')" force-render>
        <section class="m-props-section">
          <div class="m-props-section-title">
            {{ $t('dev.designer.displayCondition') }}
          </div>
          <LinkageForm />
          <div class="m-props-notice">
            {{ $t('dev.designer.displayConditionNotice') }}
          </div>
        </section>
        <section v-if="sameNameColumns.length > 0" class="m-props-section">
          <div class="m-props-section-title">
            {{ $t('dev.designer.sameNameReuse') }}
          </div>
          <div
            v-if="currentConflicts.length > 0"
            class="m-props-notice m-props-notice-warn"
          >
            <div v-for="item in currentConflicts" :key="item.index">
              {{
                $t('dev.designer.conditionConflictWith', {
                  field: item.label,
                  values: item.values,
                })
              }}
            </div>
          </div>
          <div
            v-else
            class="m-props-notice"
            :class="{ 'm-props-notice-warn': sameNameUnconditioned }"
          >
            {{
              sameNameUnconditioned
                ? $t('dev.designer.sameNameUnconditioned')
                : $t('dev.designer.sameNameSwitching')
            }}
          </div>
          <ul class="m-same-name-list">
            <li class="m-same-name-current">
              <span>{{ $t('dev.designer.currentControl') }}</span>
              <span class="text-muted">{{ conditionText(currentRow) }}</span>
            </li>
            <li v-for="item in sameNameColumns" :key="item.index">
              <span>
                {{ item.col.remark || item.col.fieldName }} ·
                {{ item.col.component }}
              </span>
              <span class="text-muted">{{ conditionText(item.col) }}</span>
            </li>
          </ul>
        </section>
      </TabPane>
      <TabPane
        key="advanced"
        :tab="$t('dev.designer.advancedTab')"
        force-render
      >
        <Collapse v-model:active-key="advancedKeys" :bordered="false">
          <CollapsePanel
            key="database"
            :header="$t('dev.designer.databaseSettings')"
            force-render
          >
            <DatabaseForm />
          </CollapsePanel>
          <CollapsePanel
            key="query"
            :header="$t('dev.designer.queryAndList')"
            force-render
          >
            <QueryForm />
          </CollapsePanel>
          <CollapsePanel
            key="scene"
            :header="$t('dev.designer.sceneSettings')"
            force-render
          >
            <SceneForm />
          </CollapsePanel>
          <CollapsePanel
            key="storage"
            :header="$t('dev.designer.storageAndExcel')"
            force-render
          >
            <StorageForm />
          </CollapsePanel>
          <CollapsePanel
            key="other"
            :header="$t('dev.designer.otherSettings')"
            force-render
          >
            <OtherForm />
          </CollapsePanel>
        </Collapse>
      </TabPane>
    </Tabs>
  </div>
</template>
<style scoped lang="less">
.m-control-props {
  .m-props-section {
    padding: 12px 8px 4px;
    border-bottom: 1px solid hsl(var(--border));
  }

  .m-props-section-title {
    padding: 0 4px 8px;
    font-weight: 500;
  }

  .m-props-notice {
    margin: 0 4px 8px;
    padding: 8px 10px;
    font-size: 12px;
    line-height: 1.6;
    background: hsl(var(--primary) / 8%);
    border-left: 3px solid hsl(var(--primary));
    border-radius: 2px;
  }

  .m-props-notice-warn {
    background: hsl(var(--warning) / 10%);
    border-left-color: hsl(var(--warning));
  }

  .m-same-name-list {
    margin: 0 4px 8px;
    font-size: 12px;

    li {
      display: flex;
      flex-direction: column;
      gap: 2px;
      padding: 6px 0;
      border-bottom: 1px dashed hsl(var(--border));

      &:last-child {
        border-bottom: 0;
      }
    }

    .m-same-name-current {
      font-weight: 500;
    }

    .text-muted {
      font-weight: 400;
      color: hsl(var(--muted-foreground));
    }
  }

  :deep(.ant-tabs-nav) {
    margin-bottom: 0;
  }

  :deep(.ant-tabs-nav-list) {
    flex: 1;
  }

  :deep(.ant-tabs-tab) {
    flex: 1;
    justify-content: center;
  }
}
</style>
