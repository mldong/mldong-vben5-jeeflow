/* eslint-disable prettier/prettier */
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
      field: 'taskName',
      title: '任务名称',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入任务名称",
        },
      },
    },
    {
      field: 'springBeanName',
      title: '类名称',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {},
      },
    },
    {
      field: 'taskState',
      title: '任务状态',
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_task_execution_queue_state'
        },
      },
    },
    {
      field: 'latestExecutionTime',
      title: '最新执行时间',
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入最新执行时间",
        },
      },
    },
    {
      field: 'allowMaxErrorCount',
      title: '允许最大失败次数',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入允许最大失败次数",
        },
      },
    },
    {
      field: 'errorCount',
      title: '运行失败次数',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入运行失败次数",
        },
      },
    },
    {
      field: 'errorReason',
      title: '最近运行错误原因',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入最近运行错误原因",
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
          placeholder: "请输入更新时间",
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
      fieldName: 'm_LIKE_taskName',
      label: '任务名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入任务名称",
      } as any,
    },
    {
      fieldName: 'm_IN_taskState',
      label: '任务状态',
      component: 'ApiDict',
      componentProps: {
        mode: 'multiple',
        code: 'sys_task_execution_queue_state',
        placeholder: "请选择任务状态",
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
        placeholder: "请输入主键",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskName',
      label: '任务名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入任务名称",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'springBeanName',
      label: '类名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入springbean名称",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'bizId',
      label: '业务ID',
      component: 'Input',
      componentProps: {
        placeholder: "请输入业务ID",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskState',
      label: '任务状态',
      component: 'ApiDict',
      componentProps: {
        code: 'sys_task_execution_queue_state',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'latestExecutionTime',
      label: '最新执行时间',
      component: 'Input',
      componentProps: {
        placeholder: "请输入最新执行时间",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'allowMaxErrorCount',
      label: '允许最大失败次数',
      component: 'Input',
      labelWidth: 180,
      defaultValue: 1000,
      componentProps: {
        placeholder: "请输入允许最大失败次数",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorCount',
      label: '运行失败次数',
      component: 'Input',
      defaultValue: 0,
      componentProps: {
        placeholder: "请输入运行失败次数",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorReason',
      label: '最近运行错误原因',
      labelWidth: 180,
      component: 'Input',
      componentProps: {
        placeholder: "请输入最近运行错误原因",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'variable',
      label: '扩展属性JSON',
      component: 'Input',
      componentProps: {
        placeholder: "请输入扩展属性JSON",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createTime',
      label: '创建时间',
      component: 'Input',
      componentProps: {
        placeholder: "请输入创建时间",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'updateTime',
      label: '更新时间',
      component: 'Input',
      componentProps: {
        placeholder: "请输入更新时间",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
  ],
};


export const historyGridSchemas: VxeGridProps<any> = {
  toolbarConfig: {
    refresh: true, // 刷新
    print: false, // 打印
    export: false, // 导出
    // custom: true, // 自定义列
    zoom: true, // 最大化最小化
  },
  columns: [
    {
      field: 'taskName',
      title: '任务名称',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入任务名称",
        },
      },
    },
    {
      field: 'springBeanName',
      title: '类名称',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {},
      },
    },
    {
      field: 'taskState',
      title: '任务状态',
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_task_execution_history_state'
        },
      },
    },
    {
      field: 'finishedTime',
      title: '完成时间',
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入完成时间",
        },
      },
    },
    {
      field: 'allowMaxErrorCount',
      title: '允许最大失败次数',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入允许最大失败次数",
        },
      },
    },
    {
      field: 'errorCount',
      title: '运行失败次数',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入运行失败次数",
        },
      },
    },
    {
      field: 'errorReason',
      title: '最近运行错误原因',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入最近运行错误原因",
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
          placeholder: "请输入更新时间",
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
export const historySearchFormSchemas: VbenFormProps = {
  schema: [
    {
      fieldName: 'm_LIKE_taskName',
      label: '任务名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入任务名称",
      } as any,
    },
    {
      fieldName: 'm_IN_taskState',
      label: '任务状态',
      component: 'ApiDict',
      componentProps: {
        mode: 'multiple',
        code: 'sys_task_execution_history_state',
        placeholder: "请选择任务状态",
      } as any,
    },
  ],
};
// 表单参数定义
export const historyFormSchamas: VbenFormProps = {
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
        placeholder: "请输入主键",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskName',
      label: '任务名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入任务名称",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'springBeanName',
      label: '类名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入springbean名称",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'bizId',
      label: '业务ID',
      component: 'Input',
      componentProps: {
        placeholder: "请输入业务ID",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskState',
      label: '任务状态',
      component: 'ApiDict',
      componentProps: {
        code: 'sys_task_execution_history_state',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'finishedTime',
      label: '完成时间',
      component: 'Input',
      componentProps: {
        placeholder: "",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'allowMaxErrorCount',
      label: '允许最大失败次数',
      component: 'Input',
      labelWidth: 180,
      defaultValue: 1000,
      componentProps: {
        placeholder: "请输入允许最大失败次数",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorCount',
      label: '运行失败次数',
      component: 'Input',
      defaultValue: 0,
      componentProps: {
        placeholder: "请输入运行失败次数",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorReason',
      label: '最近运行错误原因',
      labelWidth: 180,
      component: 'Input',
      componentProps: {
        placeholder: "请输入最近运行错误原因",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'variable',
      label: '扩展属性JSON',
      component: 'Input',
      componentProps: {
        placeholder: "请输入扩展属性JSON",
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createTime',
      label: '创建时间',
      component: 'Input',
      componentProps: {
        placeholder: "请输入创建时间",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'updateTime',
      label: '更新时间',
      component: 'Input',
      componentProps: {
        placeholder: "请输入更新时间",
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
  ],
};
