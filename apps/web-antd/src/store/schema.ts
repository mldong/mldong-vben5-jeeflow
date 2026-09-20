import { defineStore } from 'pinia';

import { devSchemaGetByTableName } from '#/api/dev/schema';
import { $t } from '#/locales';
import { toCamelCase } from '#/util/tool';
import {
  componentData,
  formComponentTypeMap,
} from '#/views/dev/schema-field/data';

// 从 schema-field 组件定义中提取组件专属 ext 默认值（如 ApiSelectTable_api 等）
const componentExtDefaults: Record<string, Record<string, any>> = {};
let _defaultsBuilt = false;
function ensureComponentExtDefaults() {
  if (_defaultsBuilt) return;
  _defaultsBuilt = true;
  componentData.forEach((comp: any) => {
    const defaults: Record<string, any> = {};
    (comp.props || []).forEach((prop: any) => {
      if (
        prop.fieldName.startsWith('ext.') &&
        prop.defaultValue !== undefined
      ) {
        // prop.fieldName 格式: ext.ApiSelectTable_api → key: ApiSelectTable_api
        defaults[prop.fieldName.slice(4)] = prop.defaultValue;
      }
    });
    if (Object.keys(defaults).length > 0) {
      componentExtDefaults[comp.value] = defaults;
    }
  });
}

const toComponentProps = (column: any) => {
  ensureComponentExtDefaults();
  // 先从组件定义取默认值（低优先级），再叠加 column.ext 实际值（高优先级）
  const defaultExt = componentExtDefaults[column.component] || {};
  const mergedExt = { ...defaultExt, ...column.ext };
  const componentProps = {} as any;
  // 组件属性的配置规则为 组件名_属性名
  Object.keys(mergedExt)
    .filter((item) => {
      return item.startsWith(`${column.component}_`);
    })
    .forEach((item) => {
      componentProps[item.replace(`${column.component}_`, '')] =
        mergedExt[item];
    });
  componentProps.placeholder =
    column.ext?.placeholder ||
    $t('common.pleaseInput', { field: column.remark });
  if (
    [
      'ApiCascader',
      'ApiDict',
      'ApiSelect',
      'ApiSelectTable',
      'ApiTreeSelect',
      'AutoComplete',
      'Select',
      'Upload',
    ].includes(column.component)
  ) {
    componentProps.placeholder =
      column.ext?.placeholder ||
      $t('common.pleaseSelect', { field: column.remark });
  }
  if (column.component === 'RangePicker') {
    componentProps.placeholder = column.placeholder
      ? column.ext.placeholder.split(',')
      : [$t('store.schema.startDate'), $t('store.schema.endDate')];
  } else if (column.component === 'CustomComponent') {
    // 自定义组件需要特殊处理
    column.component = componentProps.componentName;
    delete componentProps.componentName;
  } else if (
    column.component === 'Switch' &&
    componentProps.dataType === 'number'
  ) {
    componentProps.unCheckedValue = Number(componentProps.unCheckedValue || 0);
    componentProps.checkedValue = Number(componentProps.checkedValue || 1);
  }
  if (column.component === 'Select') {
    componentProps.class = 'w-full';
  }
  if (column.ext.popupContainerInBody) {
    componentProps.getPopupContainer = () => document.body;
  }
  return componentProps;
};

/**
 * 将单个 SchemaField 转换为 VbenForm schema 项（公共映射逻辑）
 */
const buildFormFieldSchema = (item: any) => {
  const componentProps = toComponentProps(item);
  if (item.ext.span && Number(item.ext.span) > 24) {
    item.ext.span = 24;
  }

  // display 类型组件（回显组件）在表单中渲染为占位符
  // 根据组件定义中的 type 判断，而不是数据库字段的 type
  const isDisplayComponent = formComponentTypeMap[item.component] === 'display';
  if (isDisplayComponent) {
    return {
      fieldName: item.fieldCamelName || toCamelCase(item.fieldName),
      label: item.remark,
      component: 'Input', // 使用已注册的组件作为占位
      componentProps: {
        disabled: true,
        placeholder: $t('store.schema.displayComponentTip', {
          component: item.component,
        }),
      },
    };
  }

  const res: any = {
    fieldName: item.fieldCamelName || toCamelCase(item.fieldName),
    label: item.remark,
    component: item.component,
    componentProps,
    help: item.ext.help || undefined,
    formItemClass: item.ext.span
      ? `md:col-span-${Number(item.ext.span) / 2} sm:col-span-1`
      : 'md:col-span-12 sm:col-span-1',
    ifDetail() {
      return !item.ext?.viewHide;
    },
  };
  // 只有当字段有单独的 labelWidth 时才设置，否则使用 commonConfig 的值
  if (item?.ext?.labelWidth) {
    res.labelWidth = Number.parseInt(item.ext.labelWidth);
  }
  // 处理隐藏域（ext.Input_type == hidden）
  // 使用 dependencies.show = false 隐藏整个 form-item，但值仍然可以提交
  if (item.component === 'Input' && item.ext?.Input_type === 'hidden') {
    return {
      fieldName: item.fieldCamelName || toCamelCase(item.fieldName),
      label: item.remark,
      component: 'Input',
      componentProps: {
        disabled: true,
        placeholder: $t('store.schema.hiddenFieldTip', {
          field: item.remark,
        }),
      },
      dependencies: {
        show: false,
        triggerFields: [item.fieldCamelName || toCamelCase(item.fieldName)],
      },
    };
  }
  // 处理必填校验
  if (item.ext.required === 1) {
    res.rules = 'required';
  }
  // 默认值处理
  if (item.defaultValue) {
    if (item.dataType === '12') {
      res.defaultValue = Number(item.defaultValue);
    } else if (item.dataType === '30') {
      res.defaultValue = JSON.parse(item.defaultValue);
    }
  }
  switch (res.component) {
    case 'CustomComponent': {
      res.component = item.ext.CustomComponent_componentName;
      res.componentProps = {
        ...res.componentProps,
        ...JSON.parse(item.ext.CustomComponent_params || '{}'),
      };
      break;
    }
    // 日期类组件（DatePicker/RangePicker）同样需要占满 form-item 控件区
    // 否则 ant-picker 默认内容自适应宽度，视觉上不平铺
    case 'DatePicker':
    case 'RangePicker': {
      res.componentProps = {
        ...res.componentProps,
        class: 'w-full',
      };
      break;
    }
    case 'Divider': {
      return {
        ...res,
        formItemClass: 'md:col-span-12 sm:col-span-1',
        hideLabel: true,
        renderComponentContent: () => ({
          default: () => item.remark,
        }),
      };
    }
    case 'InputNumber': {
      res.componentProps = {
        ...res.componentProps,
        class: 'w-full',
      };
      break;
    }
    // No default
  }
  return res;
};

/**
 * 将 schema 转换为表单配置
 * @param schema - schema 数据
 * @param mode - 表单模式：'add' 新增模式（过滤 addHide）、'edit' 编辑模式（过滤 editHide）
 */
export const schemaToFormOptions = (
  schema: any,
  mode: 'add' | 'edit' = 'add',
) => {
  if (!schema || Object.keys(schema).length === 0 || !schema.columns) {
    return {
      wrapperClass: 'md:grid-cols-12 sm:grid-cols-1 m-drag-wrap',
      layout: 'horizontal',
      commonConfig: {
        formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0 m-drag-row',
      },
      schema: [],
    };
  }
  // 根据 mode 过滤字段
  const hideField = mode === 'add' ? 'addHide' : 'editHide';
  return {
    wrapperClass: 'md:grid-cols-12 sm:grid-cols-1 m-drag-wrap', // 24栅格,
    layout: schema?.ext?.layout || 'horizontal',
    commonConfig: {
      formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0 m-drag-row',
      labelWidth: schema?.ext?.labelWidth
        ? Number.parseInt(schema?.ext.labelWidth)
        : undefined,
    },
    schema: schema.columns
      .filter((item: any) => item.ext[hideField] !== 1)
      .map((item: any) => buildFormFieldSchema(item)),
  };
};

/**
 * schemaToFormOptions 的不过滤版本
 * 用于 form-designer 可视化设计器，保持 columns[] 索引与预览 DOM 对齐
 * 注意：过滤掉 type === 'display' 的回显组件（这些组件用于 view/详情场景，不用于表单）
 */
export const schemaToFormOptionsAll = (schema: any) => {
  if (!schema || Object.keys(schema).length === 0 || !schema.columns) {
    return {
      wrapperClass: 'md:grid-cols-12 sm:grid-cols-1 m-drag-wrap',
      layout: 'horizontal',
      commonConfig: {
        formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0 m-drag-row',
      },
      schema: [],
    };
  }
  return {
    wrapperClass: 'md:grid-cols-12 sm:grid-cols-1 m-drag-wrap',
    layout: schema?.ext?.layout || 'horizontal',
    commonConfig: {
      formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0 m-drag-row',
      labelWidth: schema?.ext?.labelWidth
        ? Number.parseInt(schema?.ext.labelWidth)
        : undefined,
    },
    // buildFormFieldSchema 会处理 display 类型组件和 hidden 字段
    schema: schema.columns.map((item: any) => buildFormFieldSchema(item)),
  };
};

interface SchemaState {
  cache: any; // 元数据缓存
}
export const useSchemaStore = defineStore('app-schema', {
  state: (): SchemaState => ({
    cache: {},
  }),
  getters: {
    getSchema(state) {
      return (code: string) => {
        const schema: any = state.cache[code] || {};
        return schemaToFormOptions(schema);
      };
    },
  },
  actions: {
    requestData(code: string) {
      if (!code) return Promise.resolve({});
      return new Promise((resolve, reject) => {
        let resData = this.cache[code];
        if (resData) {
          let maxTime = 1000;
          const timerFun = () => {
            resData = this.cache[code];
            if (resData && Object.keys(resData).length > 0) {
              resolve(resData);
            } else {
              maxTime--;
              if (maxTime <= 0) {
                reject(new Error($t('store.schema.notFound')));
              } else {
                setTimeout(() => {
                  timerFun();
                }, 100);
              }
            }
          };
          timerFun();
          return;
        }
        this.cache[code] = {};
        devSchemaGetByTableName(
          {
            tableName: code,
          },
          'body',
        )
          .then((res) => {
            if (res?.code !== 0) {
              reject(res?.msg);
              // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
              delete this.cache[code];
              return;
            }
            this.cache[code] = res?.data;
            resolve(res?.data);
          })
          .catch((error) => {
            reject(error);
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete this.cache[code];
          });
      });
    },
  },
});

// 新增：将schema转换为表格列定义
export const schemaToTableColumns = (schema: any) => {
  if (Object.keys(schema).length === 0) {
    return [];
  }

  return schema.columns
    .filter((item: any) => item.ext?.listHide !== 1) // 可以通过ext.listHide控制是否隐藏在列表中
    .map((item: any) => {
      const column: any = {
        field: item.fieldCamelName || toCamelCase(item.fieldName),
        title: item.remark,
        minWidth: item.ext?.minWidth || 120,
        // 如果有宽度设置则使用
        ...(item.ext?.width ? { width: Number.parseInt(item.ext.width) } : {}),
        cellRender: {
          name: item.component,
          props: toComponentProps(item),
        },
      };
      return column;
    });
};

/** 下拉类：IN 搜索需多选 */
const SEARCH_SELECT_COMPONENTS = new Set([
  'ApiDict',
  'ApiSelect',
  'ApiSelectTable',
  'AutoComplete',
  'Select',
  'UserSelect',
]);
/** 树选择：IN 搜索开多选/勾选 */
const SEARCH_TREE_COMPONENTS = new Set(['ApiTreeSelect']);
/** 级联：IN 搜索开多选 */
const SEARCH_CASCADER_COMPONENTS = new Set(['ApiCascader']);
/** 单选形态：IN 搜索改为 Select 多选 */
const SEARCH_RADIO_COMPONENTS = new Set([
  'ApiRadioClassGroup',
  'ApiRadioGroup',
  'RadioClassGroup',
  'RadioGroup',
]);

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 解析搜索场景下的实际组件（表单组件与搜索形态不一致时在此收敛）
 * - BT + DatePicker/RangePicker → RangePicker
 * - IN + Radio* → Select（支持多选）
 */
const resolveSearchComponent = (item: any) => {
  const { component } = item;
  const searchType = item.ext?.searchType;

  if (
    searchType === 'BT' &&
    (component === 'DatePicker' || component === 'RangePicker')
  ) {
    return 'RangePicker';
  }
  if (searchType === 'IN' && SEARCH_RADIO_COMPONENTS.has(component)) {
    return 'Select';
  }
  return component;
};

/**
 * 按 searchType / 搜索组件调整 props（不改动表单侧 toComponentProps）
 */
const adaptSearchComponentProps = (
  item: any,
  searchComponent: string,
  componentProps: Record<string, any>,
) => {
  const searchType = item.ext?.searchType;
  const remark = item.remark || '';

  if (
    ['Input', 'InputNumber', 'InputPassword', 'Textarea'].includes(
      searchComponent,
    )
  ) {
    componentProps.placeholder = $t('common.pleaseInput', { field: remark });
  }

  // 下拉类 + IN → 多选
  if (SEARCH_SELECT_COMPONENTS.has(searchComponent)) {
    componentProps.placeholder =
      item.ext?.placeholder || $t('common.pleaseSelect', { field: remark });
    componentProps.allowClear = true;
    if (searchType === 'IN') {
      componentProps.mode = 'multiple';
      // ApiDict 单选渲染在搜索 IN 下无法多选，强制 Select
      if (
        item.component === 'ApiDict' &&
        componentProps.renderType === 'RadioGroup'
      ) {
        componentProps.renderType = 'Select';
      }
    }
  }

  // Radio* 已被 resolve 成 Select
  if (
    searchComponent === 'Select' &&
    SEARCH_RADIO_COMPONENTS.has(item.component) &&
    searchType === 'IN'
  ) {
    componentProps.placeholder =
      item.ext?.placeholder || $t('common.pleaseSelect', { field: remark });
    componentProps.allowClear = true;
    componentProps.mode = 'multiple';
    componentProps.class = 'w-full';
  }

  // 树 / 级联 + IN
  if (SEARCH_TREE_COMPONENTS.has(searchComponent) && searchType === 'IN') {
    componentProps.placeholder =
      item.ext?.placeholder || $t('common.pleaseSelect', { field: remark });
    componentProps.allowClear = true;
    componentProps.multiple = true;
    componentProps.treeCheckable = true;
  }
  if (SEARCH_CASCADER_COMPONENTS.has(searchComponent) && searchType === 'IN') {
    componentProps.placeholder =
      item.ext?.placeholder || $t('common.pleaseSelect', { field: remark });
    componentProps.allowClear = true;
    componentProps.multiple = true;
  }

  if (searchComponent === 'RangePicker') {
    // 区间控件：占位、格式；DatePicker 转来时沿用其 format/valueFormat/showTime/picker
    componentProps.placeholder =
      Array.isArray(componentProps.placeholder) &&
      componentProps.placeholder.length === 2
        ? componentProps.placeholder
        : [$t('store.schema.startDate'), $t('store.schema.endDate')];
    componentProps.allowClear = true;
    if (!componentProps.valueFormat) {
      componentProps.valueFormat =
        item.ext?.DatePicker_valueFormat ||
        item.ext?.RangePicker_valueFormat ||
        item.ext?.valueFormat ||
        'YYYY-MM-DD';
    }
    if (!componentProps.format) {
      componentProps.format =
        item.ext?.DatePicker_format ||
        item.ext?.RangePicker_format ||
        item.ext?.format ||
        componentProps.valueFormat;
    }
  } else if (searchComponent === 'DatePicker') {
    // 单日搜索（EQ 等）：勿套区间占位
    componentProps.placeholder =
      item.ext?.placeholder || $t('common.pleaseSelect', { field: remark });
    componentProps.allowClear = true;
  }

  return componentProps;
};

/**
 * 规范化低代码 / schema-table 搜索入参：
 * m_BT_ 且值为纯日期 [YYYY-MM-DD, YYYY-MM-DD] 时补 00:00:00 / 23:59:59，避免漏掉当天数据。
 * 已带时分秒或非日期字符串的不处理（如 showTime、月份选择器）。
 */
export const normalizeSearchFormValues = (
  formValues: Record<string, any> = {},
) => {
  const result: Record<string, any> = { ...formValues };
  for (const [key, val] of Object.entries(result)) {
    if (!key.startsWith('m_BT_') || !Array.isArray(val) || val.length < 2) {
      continue;
    }
    const start = val[0];
    const end = val[1];
    result[key] = [
      typeof start === 'string' && DATE_ONLY_RE.test(start)
        ? `${start} 00:00:00`
        : start,
      typeof end === 'string' && DATE_ONLY_RE.test(end)
        ? `${end} 23:59:59`
        : end,
    ];
  }
  return result;
};

// 新增：将schema转换为搜索表单定义
export const schemaToSearchFormOptions = (schema: any) => {
  if (Object.keys(schema).length === 0) {
    return {};
  }

  // 过滤出用于搜索的字段
  const searchFields = schema.columns
    .filter((item: any) => {
      return item.ext?.search && item.ext?.searchType;
    })
    .map((item: any) => {
      const componentProps = toComponentProps(item);
      const searchComponent = resolveSearchComponent(item);
      adaptSearchComponentProps(item, searchComponent, componentProps);

      const res: any = {
        fieldName: `m_${item.ext?.searchType}_${item.fieldCamelName || toCamelCase(item.fieldName)}`,
        label: item.remark,
        component: searchComponent,
        labelWidth: item?.ext?.searchLabelWidth
          ? Number.parseInt(item?.ext.searchLabelWidth)
          : undefined,
        componentProps,
      };

      // 特殊处理某些组件类型
      if (
        ['DatePicker', 'InputNumber', 'RangePicker'].includes(searchComponent)
      ) {
        res.componentProps = {
          ...res.componentProps,
          class: 'w-full',
        };
      }

      return res;
    });

  return {
    commonConfig: {
      labelWidth: schema?.ext?.searchLabelWidth
        ? Number.parseInt(schema?.ext.searchLabelWidth)
        : undefined,
    },
    schema: searchFields,
  };
};
