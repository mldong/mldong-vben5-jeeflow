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
