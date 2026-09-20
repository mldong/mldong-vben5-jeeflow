import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { $t } from '@vben/locales';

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
      field: 'title',
      title: $t('sys.message.title'),
      minWidth: 80,
      align: 'left',
      slots: { default: 'm-title' },
    },
    {
      field: 'content',
      title: $t('sys.message.content'),
      align: 'left',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.message.content'),
          }),
        },
      },
    },
    {
      field: 'msgType',
      title: $t('sys.message.msgType'),
      width: 100,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_message_msg_type',
        },
      },
    },
    {
      field: 'senderName',
      title: $t('sys.message.senderName'),
      width: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.message.senderDisplayName'),
          }),
        },
      },
    },
    {
      field: 'isRead',
      title: $t('sys.message.isRead'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.message.isRead'),
          }),
          code: 'yes_no',
        },
      },
    },
    {
      field: 'updateTime',
      title: $t('sys.message.updateTime'),
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.message.updateTime'),
          }),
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
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  schema: [
    {
      fieldName: 'm_LIKE_title',
      label: $t('sys.message.title'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.title'),
        }),
        allowClear: true,
      } as any,
    },
    {
      fieldName: 'm_IN_msgType',
      label: $t('sys.message.msgType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.message.msgType'),
        }),
        renderType: 'Select',
        code: 'sys_message_msg_type',
        mode: 'multiple',
        allowClear: true,
      } as any,
    },
    {
      fieldName: 'm_IN_isRead',
      label: $t('sys.message.isRead'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.message.isRead'),
        }),
        renderType: 'Select',
        code: 'yes_no',
        mode: 'multiple',
        allowClear: true,
      } as any,
    },
  ],
};
// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1', // 12栅格,
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
  },
  schema: [
    {
      fieldName: 'id',
      label: $t('sys.message.id'),
      component: 'Input',
      hide: true,
      componentProps: {
        placeholder: $t('common.pleaseInput', { field: $t('sys.message.id') }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'title',
      label: $t('sys.message.title'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.title'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'content',
      label: $t('sys.message.content'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.content'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'msgType',
      label: $t('sys.message.msgType'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.msgType'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'bizType',
      label: $t('sys.message.bizType'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.bizType'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'bizId',
      label: $t('sys.message.bizId'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.bizId'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'receiverUserId',
      label: $t('sys.message.receiverUserId'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.receiverUserId'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'senderUserId',
      label: $t('sys.message.senderUserId'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.senderUserId'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'senderName',
      label: $t('sys.message.senderDisplayName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.senderDisplayName'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'url',
      label: $t('sys.message.url'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.url'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'variable',
      label: $t('sys.message.variable'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.variable'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'isRead',
      label: $t('sys.message.isRead'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.isRead'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createUser',
      label: $t('sys.message.createUser'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.createUser'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createTime',
      label: $t('sys.message.createTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.createTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'updateUser',
      label: $t('sys.message.updateUser'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.updateUser'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'updateTime',
      label: $t('sys.message.updateTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.message.updateTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
