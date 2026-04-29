import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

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
      title: '标题',
      minWidth: 80,
      align: 'left',
      slots: { default: 'm-title' },
    },
    {
      field: 'content',
      title: '消息内容',
      align: 'left',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入消息内容',
        },
      },
    },
    {
      field: 'msgType',
      title: '消息类型',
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
      title: '发送人',
      width: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入发送人显示名',
        },
      },
    },
    {
      field: 'isRead',
      title: '是否已读',
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          placeholder: '请选择是否已读',
          code: 'yes_no',
        },
      },
    },
    {
      field: 'updateTime',
      title: '更新时间',
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入更新时间',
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
  wrapperClass: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4',
  schema: [
    {
      fieldName: 'm_LIKE_title',
      label: '标题',
      component: 'Input',
      componentProps: {
        placeholder: '请输入标题',
        allowClear: true,
      } as any,
    },
    {
      fieldName: 'm_IN_msgType',
      label: '消息类型',
      component: 'ApiDict',
      componentProps: {
        placeholder: '请选择消息类型',
        renderType: 'Select',
        code: 'sys_message_msg_type',
        mode: 'multiple',
        allowClear: true,
      } as any,
    },
    {
      fieldName: 'm_IN_isRead',
      label: '是否已读',
      component: 'ApiDict',
      componentProps: {
        placeholder: '请选择是否已读',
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
      label: '主键',
      component: 'Input',
      hide: true,
      componentProps: {
        placeholder: '请输入主键',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'title',
      label: '标题',
      component: 'Input',
      componentProps: {
        placeholder: '请输入标题',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'content',
      label: '消息内容',
      component: 'Input',
      componentProps: {
        placeholder: '请输入消息内容',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'msgType',
      label: '消息类型',
      component: 'Input',
      componentProps: {
        placeholder: '请输入消息类型',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'bizType',
      label: '业务类型',
      component: 'Input',
      componentProps: {
        placeholder: '请输入业务类型',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'bizId',
      label: '业务ID',
      component: 'Input',
      componentProps: {
        placeholder: '请输入业务ID',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'receiverUserId',
      label: '接收人ID',
      component: 'Input',
      componentProps: {
        placeholder: '请输入接收人ID',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'senderUserId',
      label: '发送用户ID',
      component: 'Input',
      componentProps: {
        placeholder: '请输入发送用户ID',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'senderName',
      label: '发送人显示名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入发送人显示名',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'url',
      label: '跳转链接',
      component: 'Input',
      componentProps: {
        placeholder: '请输入跳转链接',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'variable',
      label: '扩展字段JSON',
      component: 'Input',
      componentProps: {
        placeholder: '请输入扩展字段JSON',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'isRead',
      label: '是否已读',
      component: 'Input',
      componentProps: {
        placeholder: '请输入是否已读',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createUser',
      label: '创建用户',
      component: 'Input',
      componentProps: {
        placeholder: '请输入创建用户',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createTime',
      label: '创建时间',
      component: 'Input',
      componentProps: {
        placeholder: '请输入创建时间',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'updateUser',
      label: '更新用户',
      component: 'Input',
      componentProps: {
        placeholder: '请输入更新用户',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'updateTime',
      label: '更新时间',
      component: 'Input',
      componentProps: {
        placeholder: '请输入更新时间',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
