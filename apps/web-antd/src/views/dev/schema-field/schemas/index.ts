import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { computed } from 'vue';

import { useAccess } from '@vben/access';
import { SUPPORT_LANGUAGES } from '@vben/constants';
import { $t } from '@vben/locales';

import { componentPropsData, componentSelectOptions } from '../data';
// 判断是否有拖拽权限
const canRowDrag = computed(() => {
  const { hasAccessByCodes } = useAccess();
  return hasAccessByCodes(['admin', 'dev:schemaField:updateSort']);
});
// 表格参数定义
export const gridSchemas: VxeGridProps<any> = {
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
  },
  rowConfig: {
    useKey: true,
    drag: canRowDrag.value,
  },
  columns: [
    { type: 'checkbox', width: 60 },
    {
      field: 'fieldName',
      title: $t('dev.schemaField.fieldName'),
      minWidth: 80,
      align: 'left',
      dragSort: canRowDrag.value,
    },
    { field: 'remark', title: $t('dev.schemaField.fieldRemark'), minWidth: 80 },
    {
      field: 'component',
      title: $t('dev.schemaField.componentName'),
      minWidth: 80,
      slots: {
        default({ row }: any) {
          if (row.component === 'CustomComponent') {
            return `${row.ext[`${row.component}_componentName`]}`;
          }
          return `${row.component}`;
        },
      },
    },
    {
      field: 'nullable',
      title: $t('dev.schemaField.nullable'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
    {
      field: 'updateTime',
      title: $t('dev.schemaField.updateTime'),
      width: 140,
    },
    {
      width: 160,
      title: $t('common.operation'),
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
};
// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1', // 24栅格,
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
  },
  schema: [
    {
      fieldName: 'baseinfo',
      component: 'Divider',
      label: $t('dev.schemaField.baseInfo'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('dev.schemaField.baseInfo');
          },
        };
      },
    },
    {
      fieldName: 'id',
      label: $t('dev.schemaField.schemaFieldId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'schemaId',
      label: $t('dev.schemaField.schemaId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['schemaId'],
      },
    },
    {
      fieldName: 'fieldName',
      label: $t('dev.schemaField.fieldName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.fieldName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'remark',
      label: $t('dev.schemaField.fieldRemark'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.fieldRemark'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'fieldSize',
      label: $t('dev.schemaField.fieldSize'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.fieldSize'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'dataType',
      label: $t('dev.schemaField.dataType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.dataType'),
        }),
        code: 'dev_schema_field_data_type',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'isPrimary',
      label: $t('dev.schemaField.isPrimary'),
      component: 'ApiDict',
      defaultValue: 0,
      componentProps: {
        code: 'yes_no',
        renderType: 'RadioGroup',
        isBtn: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'nullable',
      label: $t('dev.schemaField.nullable'),
      defaultValue: 1,
      component: 'ApiDict',
      componentProps: {
        code: 'yes_no',
        renderType: 'RadioGroup',
        isBtn: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'defaultValue',
      label: $t('dev.schemaField.defaultValue'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.defaultValue'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'ext.memorandum',
      label: $t('dev.schemaField.memorandum'),
      component: 'Textarea',
      help: $t('dev.schemaField.memorandumHelp'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.memorandum'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'formProps',
      component: 'Divider',
      label: $t('dev.schemaField.formProps'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('dev.schemaField.formProps');
          },
        };
      },
    },
    {
      fieldName: 'component',
      label: $t('dev.schemaField.componentType'),
      component: 'Select',
      defaultValue: 'Input',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        class: 'w-full',
        options: componentSelectOptions,
        showSearch: true,
        optionFilterProp: 'label',
        allowClear: true,
      },
      rules: 'selectRequired',
    },
    {
      fieldName: 'ext.searchType',
      label: $t('dev.schemaField.searchType'),
      component: 'Select',
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        class: 'w-full',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.searchType'),
        }),
        allowClear: true,
        options: [
          { label: $t('dev.schemaField.searchTypeEq'), value: 'EQ' },
          { label: $t('dev.schemaField.searchTypeIn'), value: 'IN' },
          { label: $t('dev.schemaField.searchTypeLike'), value: 'LIKE' },
          { label: $t('dev.schemaField.searchTypeBt'), value: 'BT' },
        ],
      },
    },
    {
      fieldName: 'ext.tableAlias',
      label: $t('dev.schemaField.tableAlias'),
      help: $t('dev.schemaField.tableAliasHelp'),
      component: 'Input',
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.tableAlias'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.placeholder',
      label: $t('dev.schemaField.placeholderText'),
      component: 'Input',
      formItemClass: 'md:col-span-4 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.placeholderText'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.description',
      label: $t('dev.schemaField.description'),
      component: 'Input',
      formItemClass: 'md:col-span-4 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.description'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.help',
      label: $t('dev.schemaField.helpTip'),
      component: 'Input',
      formItemClass: 'md:col-span-4 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.helpTip'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.addHide',
      label: $t('dev.schemaField.addHide'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.addHide'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.editHide',
      label: $t('dev.schemaField.editHide'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.editHide'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.listHide',
      label: $t('dev.schemaField.listHide'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.listHide'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.viewHide',
      label: $t('dev.schemaField.viewHide'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.viewHide'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.addDisabled',
      label: $t('dev.schemaField.addDisabled'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.addDisabled'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.editDisabled',
      label: $t('dev.schemaField.editDisabled'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.editDisabled'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.required',
      label: $t('dev.schemaField.required'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.required'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.search',
      label: $t('dev.schemaField.searchable'),
      component: 'ApiDict',
      defaultValue: 0,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      componentProps: {
        isBtn: true,
        code: 'yes_no',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.searchable'),
        }),
        renderType: 'RadioGroup',
      },
    },
    {
      fieldName: 'ext.span',
      label: $t('dev.schemaField.span'),
      component: 'InputNumber',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        min: 1,
        max: 24,
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.span'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.searchSpan',
      label: $t('dev.schemaField.searchSpan'),
      component: 'InputNumber',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        min: 1,
        max: 24,
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.searchSpan'),
        }),
        allowClear: true,
      },
    },
    // 组件自定义配置
    ...componentPropsData,
    {
      fieldName: 'layoutProps',
      component: 'Divider',
      label: $t('dev.schemaField.layoutProps'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('dev.schemaField.layoutProps');
          },
        };
      },
    },
    {
      fieldName: 'ext.labelWidth',
      label: $t('dev.schemaField.labelWidth'),
      component: 'Input',
      labelWidth: 120,
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.labelWidth'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.searchLabelWidth',
      label: $t('dev.schemaField.searchLabelWidth'),
      component: 'Input',
      labelWidth: 120,
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.searchLabelWidth'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.minWidth',
      label: $t('dev.schemaField.minWidth'),
      component: 'Input',
      labelWidth: 120,
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.minWidth'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.width',
      label: $t('dev.schemaField.width'),
      component: 'Input',
      labelWidth: 120,
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.width'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'extProps',
      component: 'Divider',
      label: $t('dev.schemaField.extProps'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('dev.schemaField.extProps');
          },
        };
      },
    },
    {
      fieldName: 'ext.controlledFieldName',
      label: $t('dev.schemaField.controlledFieldName'),
      component: 'Input',
      labelWidth: 120,
      formItemClass: 'md:col-span-6 sm:col-span-1',
      help: $t('dev.schemaField.controlledFieldNameHelp'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.controlledFieldName'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.controlledFieldValue',
      label: $t('dev.schemaField.controlledFieldValue'),
      component: 'Input',
      labelWidth: 120,
      formItemClass: 'md:col-span-6 sm:col-span-1',
      help: $t('dev.schemaField.controlledFieldValueHelp'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.schemaField.controlledFieldValue'),
        }),
        allowClear: true,
      },
    },
    {
      fieldName: 'ext.storageType',
      label: $t('dev.schemaField.storageType'),
      labelWidth: 120,
      component: 'ApiDict',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        code: 'dev_schema_field_storage_type',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.storageType'),
        }),
        allowClear: true,
        autoSelect: 'first',
      },
    },
    {
      fieldName: 'ext.excelColumnHandlerType',
      label: $t('dev.schemaField.excelColumnHandlerType'),
      labelWidth: 120,
      component: 'ApiDict',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      componentProps: {
        code: 'excel_column_handler',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.excelColumnHandlerType'),
        }),
        allowClear: true,
      },
    },

    {
      fieldName: 'ext.targetTable',
      label: $t('dev.schemaField.targetTable'),
      labelWidth: 120,
      component: 'ApiSelect',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['ext.storageType'],
        if: (values: any) => {
          return [4, 5].includes(values.ext.storageType);
        },
      },
      rules: 'selectRequired',
      componentProps: {
        api: '/dev/schema/select',
        placeholder: $t('common.pleaseSelect', {
          field: $t('dev.schemaField.targetTable'),
        }),
        searchKeys: 'tableName,remark',
        params: {
          labelKey: 'remark',
        },
        allowClear: true,
        showSearch: true,
      },
    },
    {
      fieldName: 'ext.foreignKey',
      label: $t('dev.schemaField.foreignKey'),
      labelWidth: 120,
      component: 'ApiSelect',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'selectRequired',
      dependencies: {
        triggerFields: ['ext.storageType'],
        if: (values: any) => {
          return [4, 5].includes(values.ext.storageType);
        },
      },
      componentProps: (values: any) => {
        return {
          api: '/dev/schemaField/select',
          placeholder: $t('common.pleaseSelect', {
            field: $t('dev.schemaField.foreignKey'),
          }),
          searchKeys: 'fieldName,remark',
          params: {
            m_EQ_schemaId: values.ext.targetTable,
            labelKey: 'remark',
          },
          allowClear: true,
          showSearch: true,
        };
      },
    },
    {
      fieldName: 'ext.expandFields',
      label: $t('dev.schemaField.expandFields'),
      labelWidth: 120,
      component: 'ApiSelect',
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'selectRequired',
      dependencies: {
        triggerFields: ['ext.storageType'],
        if: (values: any) => {
          return [2].includes(values.ext.storageType);
        },
      },
      componentProps: (values: any) => {
        return {
          api: '/dev/schemaField/select',
          placeholder: $t('common.pleaseSelect', {
            field: $t('dev.schemaField.expandFields'),
          }),
          searchKeys: 'fieldName,remark',
          params: {
            m_EQ_schemaId: values.schemaId,
            labelKey: 'remark',
            valueKey: 'fieldName',
          },
          allowClear: true,
          showSearch: true,
          mode: 'multiple',
        };
      },
    },
    // §4：同 dev_schema——不声明进台账 schema 的话，台账一次保存就把设计器填的多语言抹平
    ...(SUPPORT_LANGUAGES.length > 1
      ? SUPPORT_LANGUAGES.map((lang) => ({
          fieldName: `ext.i18n.${lang.value}`,
          label: $t('dev.schemaField.nameI18n', { lang: lang.value }),
          component: 'Input',
          componentProps: {
            placeholder: $t('common.pleaseInput', {
              field: $t('dev.schemaField.nameI18n', { lang: lang.value }),
            }),
            allowClear: true,
          },
          formItemClass: 'md:col-span-12 sm:col-span-1',
        }))
      : []),
  ],
};
