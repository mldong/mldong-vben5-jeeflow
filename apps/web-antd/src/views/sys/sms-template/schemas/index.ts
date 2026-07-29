import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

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
      title: '业务类型',
      minWidth: 120,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_biz_type',
          placeholder: '请选择业务类型',
        },
      },
    },
    {
      field: 'templateCode',
      title: '模板编码',
      minWidth: 160,
    },
    {
      field: 'provider',
      title: '厂商',
      minWidth: 120,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_provider',
          placeholder: '请选择厂商',
        },
      },
    },
    {
      field: 'content',
      title: '模板内容',
      minWidth: 280,
    },
    {
      field: 'signature',
      title: '短信签名',
      minWidth: 120,
    },
    {
      field: 'enabled',
      title: '是否启用',
      minWidth: 100,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
          renderType: 'Switch',
          placeholder: '请选择是否启用',
        },
      },
    },
    {
      field: 'remark',
      title: '备注',
      minWidth: 160,
    },
    {
      field: 'createTime',
      title: '创建时间',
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
      title: '操作',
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
      label: '业务类型',
      componentProps: {
        code: 'sys_sms_biz_type',
        mode: 'multiple',
        placeholder: '请选择业务类型',
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_templateCode',
      label: '模板编码',
      componentProps: {
        placeholder: '请输入模板编码',
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_provider',
      label: '厂商',
      componentProps: {
        code: 'sys_sms_provider',
        mode: 'multiple',
        placeholder: '请选择厂商',
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_enabled',
      label: '是否启用',
      componentProps: {
        code: 'yes_no',
        renderType: 'Select',
        mode: 'multiple',
        placeholder: '请选择是否启用',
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
      label: '主键',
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
      label: '业务类型',
      component: 'ApiDict',
      rules: 'selectRequired',
      componentProps: {
        code: 'sys_sms_biz_type',
        placeholder: '请选择业务类型',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'templateCode',
      label: '模板编码',
      component: 'Input',
      rules: 'required',
      componentProps: {
        placeholder: '请输入模板编码(= SmsBizTypeEnum.name())',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'provider',
      label: '厂商',
      component: 'ApiDict',
      rules: 'selectRequired',
      componentProps: {
        code: 'sys_sms_provider',
        placeholder: '请选择厂商',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'content',
      label: '模板内容',
      component: 'Textarea',
      rules: 'required',
      componentProps: {
        placeholder: `请输入模板内容(含 ${codePlaceholder} 等占位符)`,
        rows: 4,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'signature',
      label: '短信签名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入短信签名',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'enabled',
      label: '是否启用',
      component: 'ApiDict',
      defaultValue: '1',
      rules: 'selectRequired',
      componentProps: {
        code: 'yes_no',
        renderType: 'RadioGroup',
        isBtn: true,
        placeholder: '请选择是否启用',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入备注',
        rows: 3,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
