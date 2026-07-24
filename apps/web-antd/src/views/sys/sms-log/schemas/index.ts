/* eslint-disable prettier/prettier */
import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

// 表格参数定义(sms_log 只读:不展示写操作按钮)
export const gridSchemas: VxeGridProps<any> = {
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    zoom: true, // 最大化最小化
  },
  columns: [
    {
      field: 'phone',
      title: '手机号',
      minWidth: 130,
    },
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
      title: '发送内容',
      minWidth: 280,
    },
    {
      field: 'status',
      title: '状态',
      minWidth: 100,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_log_status',
          placeholder: '请选择状态',
        },
      },
    },
    {
      field: 'errorMsg',
      title: '失败原因',
      minWidth: 200,
    },
    {
      field: 'costMs',
      title: '耗时(ms)',
      minWidth: 100,
    },
    {
      field: 'clientIp',
      title: '客户端IP',
      minWidth: 130,
    },
    {
      field: 'createTime',
      title: '发送时间',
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
      width: 320,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
};

// 搜索表单参数定义
// 字典类字段使用 m_IN_ + ApiDict(mode:multiple) 多选
// 时间区间使用 m_BT_ + RangePicker
export const searchFormSchemas: VbenFormProps = {
  schema: [
    {
      component: 'Input',
      fieldName: 'm_LIKE_phone',
      label: '手机号',
      componentProps: {
        placeholder: '请输入手机号',
      },
    },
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
      fieldName: 'm_IN_status',
      label: '状态',
      componentProps: {
        code: 'sys_sms_log_status',
        mode: 'multiple',
        placeholder: '请选择状态',
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'm_BT_createTime',
      label: '发送时间',
      componentProps: {
        placeholder: ['请选择开始时间', '请选择结束时间'],
        valueFormat: 'YYYY-MM-DD',
      } as any,
    },
  ],
};

// 详情表单(短信发送日志只读,详情页用 sys_sms_log 表所有字段展示)
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1',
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
      fieldName: 'taskId',
      label: '任务ID',
      component: 'Input',
      componentProps: {
        placeholder: '请输入任务ID',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'phone',
      label: '手机号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入手机号',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'bizType',
      label: '业务类型',
      component: 'ApiDict',
      componentProps: {
        code: 'sys_sms_biz_type',
        placeholder: '请选择业务类型',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'provider',
      label: '厂商',
      component: 'ApiDict',
      componentProps: {
        code: 'sys_sms_provider',
        placeholder: '请选择厂商',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'content',
      label: '发送内容',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入发送内容',
        rows: 4,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'status',
      label: '状态',
      component: 'ApiDict',
      componentProps: {
        code: 'sys_sms_log_status',
        placeholder: '请选择状态',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'errorMsg',
      label: '失败原因',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入失败原因',
        rows: 3,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'costMs',
      label: '耗时(ms)',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入耗时',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'clientIp',
      label: '客户端IP',
      component: 'Input',
      componentProps: {
        placeholder: '请输入客户端IP',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
