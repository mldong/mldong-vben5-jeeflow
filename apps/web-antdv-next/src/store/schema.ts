import { defineStore } from 'pinia';

import { devSchemaGetByTableName } from '#/api/dev/schema';
import { toCamelCase } from '#/util/tool';

const toComponentProps = (column: any) => {
  const componentProps = {} as any;
  // 组件属性的配置规则为 组件名_属性名
  Object.keys(column.ext)
    .filter((item) => {
      return item.startsWith(`${column.component}_`);
    })
    .forEach((item) => {
      componentProps[item.replace(`${column.component}_`, '')] =
        column.ext[item];
    });
  componentProps.placeholder =
    column.ext?.placeholder || `请输入${column.remark}`;
  if (
    [
      'ApiCascader',
      'ApiDict',
      'ApiSelect',
      'ApiTreeSelect',
      'AutoComplete',
      'Select',
      'Upload',
    ].includes(column.component)
  ) {
    componentProps.placeholder =
      column.ext?.placeholder || `请选择${column.remark}`;
  }
  if (column.component === 'RangePicker') {
    componentProps.placeholder = column.placeholder
      ? column.ext.placeholder.split(',')
      : ['开始日期', '结束日期'];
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
export const schemaToFormOptions = (schema: any) => {
  if (Object.keys(schema).length === 0) {
    return schema;
  }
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
      .filter((item: any) => item.ext.addHide !== true)
      .map((item: any) => {
        const componentProps = toComponentProps(item);
        if (item.ext.span && Number(item.ext.span) > 24) {
          item.ext.span = 24;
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
        // 处理隐藏域
        if (
          item.fieldCamelName === 'id' ||
          (item.component === 'Input' && componentProps.type === 'hidden')
        ) {
          res.dependencies = {
            show: false,
            triggerFields: [item.fieldCamelName],
          };
        }
        // 处理必填校验
        if (item.ext.required === 1) {
          res.rules = 'required';
        }
        // 默认值处理
        if (item.defaultValue) {
          if (item.dataType === '12') {
            // 整形
            res.defaultValue = Number(item.defaultValue);
          } else if (item.dataType === '30') {
            // 对象
            res.defaultValue = JSON.parse(item.defaultValue);
          }
        }
        switch (res.component) {
          case 'CustomComponent': {
            // 如果为自定义组件，则读取配置
            res.component = item.ext.CustomComponent_componentName;
            res.componentProps = {
              ...res.componentProps,
              ...JSON.parse(item.ext.CustomComponent_params || '{}'),
            };

            break;
          }
          case 'Divider': {
            // 分割线
            return {
              ...res,
              formItemClass: 'md:col-span-12 sm:col-span-1',
              hideLabel: true,
              renderComponentContent: () => {
                return {
                  default: () => {
                    return item.remark;
                  },
                };
              },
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
      }),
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
        let dictData = this.cache[code];
        if (dictData) {
          let maxTime = 1000;
          const timerFun = () => {
            dictData = this.cache[code];
            if (dictData.length > 0) {
              resolve(dictData);
            } else {
              maxTime--;
              if (maxTime <= 0) {
                resolve(dictData);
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
    componentProps.placeholder = `请输入${remark}`;
  }

  // 下拉类 + IN → 多选
  if (SEARCH_SELECT_COMPONENTS.has(searchComponent)) {
    componentProps.placeholder = item.ext?.placeholder || `请选择${remark}`;
    componentProps.allowClear = true;
    if (searchType === 'IN') {
      componentProps.mode = 'multiple';
      if (
        item.component === 'ApiDict' &&
        componentProps.renderType === 'RadioGroup'
      ) {
        componentProps.renderType = 'Select';
      }
    }
  }

  if (
    searchComponent === 'Select' &&
    SEARCH_RADIO_COMPONENTS.has(item.component) &&
    searchType === 'IN'
  ) {
    componentProps.placeholder = item.ext?.placeholder || `请选择${remark}`;
    componentProps.allowClear = true;
    componentProps.mode = 'multiple';
    componentProps.class = 'w-full';
  }

  if (SEARCH_TREE_COMPONENTS.has(searchComponent) && searchType === 'IN') {
    componentProps.placeholder = item.ext?.placeholder || `请选择${remark}`;
    componentProps.allowClear = true;
    componentProps.multiple = true;
    componentProps.treeCheckable = true;
  }
  if (SEARCH_CASCADER_COMPONENTS.has(searchComponent) && searchType === 'IN') {
    componentProps.placeholder = item.ext?.placeholder || `请选择${remark}`;
    componentProps.allowClear = true;
    componentProps.multiple = true;
  }

  if (searchComponent === 'RangePicker') {
    componentProps.placeholder =
      Array.isArray(componentProps.placeholder) &&
      componentProps.placeholder.length === 2
        ? componentProps.placeholder
        : ['开始日期', '结束日期'];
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
    componentProps.placeholder = item.ext?.placeholder || `请选择${remark}`;
    componentProps.allowClear = true;
  }

  return componentProps;
};

/**
 * 规范化低代码 / schema-table 搜索入参：
 * m_BT_ 且值为纯日期 [YYYY-MM-DD, YYYY-MM-DD] 时补 00:00:00 / 23:59:59。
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

  // 过滤出用于搜索的字段的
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
