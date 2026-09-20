import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { $t } from '@vben/locales';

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
      title: $t('sys.smsLog.phone'),
      minWidth: 130,
    },
    {
      field: 'bizType',
      title: $t('sys.smsLog.bizType'),
      minWidth: 120,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_biz_type',
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.smsLog.bizType'),
          }),
        },
      },
    },
    {
      field: 'provider',
      title: $t('sys.smsLog.provider'),
      minWidth: 120,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_provider',
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.smsLog.provider'),
          }),
        },
      },
    },
    {
      field: 'content',
      title: $t('sys.smsLog.content'),
      minWidth: 280,
    },
    {
      field: 'status',
      title: $t('sys.smsLog.status'),
      minWidth: 100,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_sms_log_status',
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.smsLog.status'),
          }),
        },
      },
    },
    {
      field: 'errorMsg',
      title: $t('sys.smsLog.errorMsg'),
      minWidth: 200,
    },
    {
      field: 'costMs',
      title: $t('sys.smsLog.costMs'),
      minWidth: 100,
    },
    {
      field: 'clientIp',
      title: $t('sys.smsLog.clientIp'),
      minWidth: 130,
    },
    {
      field: 'createTime',
      title: $t('sys.smsLog.createTime'),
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
      title: $t('common.operation'),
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
      label: $t('sys.smsLog.phone'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsLog.phone'),
        }),
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_bizType',
      label: $t('sys.smsLog.bizType'),
      componentProps: {
        code: 'sys_sms_biz_type',
        mode: 'multiple',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsLog.bizType'),
        }),
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_provider',
      label: $t('sys.smsLog.provider'),
      componentProps: {
        code: 'sys_sms_provider',
        mode: 'multiple',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsLog.provider'),
        }),
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_IN_status',
      label: $t('sys.smsLog.status'),
      componentProps: {
        code: 'sys_sms_log_status',
        mode: 'multiple',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsLog.status'),
        }),
      },
    },
    {
      component: 'RangePicker',
      fieldName: 'm_BT_createTime',
      label: $t('sys.smsLog.createTime'),
      componentProps: {
        placeholder: [
          $t('sys.smsLog.startTimePlaceholder'),
          $t('sys.smsLog.endTimePlaceholder'),
        ],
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
      label: $t('sys.smsLog.id'),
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
      label: $t('sys.smsLog.taskId'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsLog.taskId'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'phone',
      label: $t('sys.smsLog.phone'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsLog.phone'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'bizType',
      label: $t('sys.smsLog.bizType'),
      component: 'ApiDict',
      componentProps: {
        code: 'sys_sms_biz_type',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsLog.bizType'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'provider',
      label: $t('sys.smsLog.provider'),
      component: 'ApiDict',
      componentProps: {
        code: 'sys_sms_provider',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsLog.provider'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'content',
      label: $t('sys.smsLog.content'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsLog.content'),
        }),
        rows: 4,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'status',
      label: $t('sys.smsLog.status'),
      component: 'ApiDict',
      componentProps: {
        code: 'sys_sms_log_status',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsLog.status'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'errorMsg',
      label: $t('sys.smsLog.errorMsg'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsLog.errorMsg'),
        }),
        rows: 3,
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'costMs',
      label: $t('sys.smsLog.costMs'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsLog.costMs'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'clientIp',
      label: $t('sys.smsLog.clientIp'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.smsLog.clientIp'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
