import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { $t } from '@vben/locales';

// 占位符示例文本
const codePlaceholder = '$' + '{code}';

// 表格参数定义
export const gridSchemas: VxeGridProps<any> = {
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
  },
  columns: [
    { type: 'checkbox', width: 60 },
    {
      field: 'bizType',
      title: $t('sys.smsTemplate.bizType'),
      minWidth: 120,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_biz_type',
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.smsTemplate.bizType'),
          }),
        },
      },
    },
    {
      field: 'templateCode',
      title: $t('sys.smsTemplate.templateCode'),
      minWidth: 160,
    },
    {
      field: 'provider',
      title: $t('sys.smsTemplate.provider'),
      minWidth: 120,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_provider',
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.smsTemplate.provider'),
          }),
        },
      },
    },
    {
      field: 'content',
      title: $t('sys.smsTemplate.content'),
      minWidth: 280,
    },
    {
      field: 'signature',
      title: $t('sys.smsTemplate.signature'),
      minWidth: 120,
    },
    {
      field: 'enabled',
      title: $t('sys.smsTemplate.enabled'),
      minWidth: 100,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
          renderType: 'Switch',
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.smsTemplate.enabled'),
          }),
        },
      },
    },
    {
      field: 'remark',
      title: $t('sys.smsTemplate.remark'),
      minWidth: 160,
    },
    {
      field: 'createTime',
      title: $t('sys.smsTemplate.createTime'),
      minWidth: 160,
      cellRender: {
        name: 'DatePicker',
        props: {
          format: 'YYYY-MM-DD HH:mm:ss',
          valueFormat: 'YYYY-MM-DD HH:mm:ss',
        },
      },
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

// 搜索表单参数定义
export const searchFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'ApiDict',
      fieldName: 'm_IN_bizType',
      label: $t('sys.smsTemplate.bizType'),
      componentProps: {
        code: 'sys_sms_biz_type',
        mode: 'multiple',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsTemplate.bizType'),
        }),
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_templateCode',
      label: $t('sys.smsTemplate.templateCode'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsTemplate.templateCode'),
        }),
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_provider',
      label: $t('sys.smsTemplate.provider'),
      componentProps: {
        code: 'sys_sms_provider',
        mode: 'multiple',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsTemplate.provider'),
        }),
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_enabled',
      label: $t('sys.smsTemplate.enabled'),
      componentProps: {
        code: 'yes_no',
        renderType: 'Select',
        mode: 'multiple',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsTemplate.enabled'),
        }),
      },
    },
  ],
};

// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1', // 12栅格,
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:grid-cols-1 pb-4 pt-0',
  },
  schema: [
    {
      fieldName: 'id',
      label: $t('sys.smsTemplate.id'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
      componentProps: {
        type: 'hidden',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'bizType',
      label: $t('sys.smsTemplate.bizType'),
      component: 'ApiDict',
      rules: 'selectRequired',
      componentProps: {
        code: 'sys_sms_biz_type',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsTemplate.bizType'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'templateCode',
      label: $t('sys.smsTemplate.templateCode'),
      component: 'Input',
      rules: 'required',
      componentProps: {
        placeholder: $t('sys.smsTemplate.templateCodePlaceholder'),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'provider',
      label: $t('sys.smsTemplate.provider'),
      component: 'ApiDict',
      rules: 'selectRequired',
      componentProps: {
        code: 'sys_sms_provider',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsTemplate.provider'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'content',
      label: $t('sys.smsTemplate.content'),
      component: 'Textarea',
      rules: 'required',
      componentProps: {
        placeholder: $t('sys.smsTemplate.contentPlaceholder', {
          code: codePlaceholder,
        }),
        rows: 4,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'signature',
      label: $t('sys.smsTemplate.signature'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsTemplate.signature'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'enabled',
      label: $t('sys.smsTemplate.enabled'),
      component: 'ApiDict',
      defaultValue: '1',
      rules: 'selectRequired',
      componentProps: {
        code: 'yes_no',
        renderType: 'RadioGroup',
        isBtn: true,
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsTemplate.enabled'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'remark',
      label: $t('sys.smsTemplate.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsTemplate.remark'),
        }),
        rows: 3,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
