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
      field: 'taskName',
      title: $t('sys.taskQueue.taskName'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.taskName'),
          }),
        },
      },
    },
    {
      field: 'springBeanName',
      title: $t('sys.taskQueue.springBeanName'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {},
      },
    },
    {
      field: 'taskState',
      title: $t('sys.taskQueue.taskState'),
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_task_execution_queue_state',
        },
      },
    },
    {
      field: 'latestExecutionTime',
      title: $t('sys.taskQueue.latestExecutionTime'),
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.latestExecutionTime'),
          }),
        },
      },
    },
    {
      field: 'allowMaxErrorCount',
      title: $t('sys.taskQueue.allowMaxErrorCount'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.allowMaxErrorCount'),
          }),
        },
      },
    },
    {
      field: 'errorCount',
      title: $t('sys.taskQueue.errorCount'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.errorCount'),
          }),
        },
      },
    },
    {
      field: 'errorReason',
      title: $t('sys.taskQueue.errorReason'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.errorReason'),
          }),
        },
      },
    },
    {
      field: 'updateTime',
      title: $t('sys.taskQueue.updateTime'),
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.updateTime'),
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
  schema: [
    {
      fieldName: 'm_LIKE_taskName',
      label: $t('sys.taskQueue.taskName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.taskName'),
        }),
      } as any,
    },
    {
      fieldName: 'm_IN_taskState',
      label: $t('sys.taskQueue.taskState'),
      component: 'ApiDict',
      componentProps: {
        mode: 'multiple',
        code: 'sys_task_execution_queue_state',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.taskQueue.taskState'),
        }),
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
      label: $t('sys.taskQueue.id'),
      component: 'Input',
      hide: true,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.id'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskName',
      label: $t('sys.taskQueue.taskName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.taskName'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'springBeanName',
      label: $t('sys.taskQueue.springBeanName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('sys.taskQueue.springBeanNamePlaceholder'),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'bizId',
      label: $t('sys.taskQueue.bizId'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.bizId'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskState',
      label: $t('sys.taskQueue.taskState'),
      component: 'ApiDict',
      componentProps: {
        code: 'sys_task_execution_queue_state',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'latestExecutionTime',
      label: $t('sys.taskQueue.latestExecutionTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.latestExecutionTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'allowMaxErrorCount',
      label: $t('sys.taskQueue.allowMaxErrorCount'),
      component: 'Input',
      labelWidth: 180,
      defaultValue: 1000,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.allowMaxErrorCount'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorCount',
      label: $t('sys.taskQueue.errorCount'),
      component: 'Input',
      defaultValue: 0,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.errorCount'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorReason',
      label: $t('sys.taskQueue.errorReason'),
      labelWidth: 180,
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.errorReason'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'variable',
      label: $t('sys.taskQueue.variable'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.variable'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createTime',
      label: $t('sys.taskQueue.createTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.createTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'updateTime',
      label: $t('sys.taskQueue.updateTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.updateTime'),
        }),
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
      title: $t('sys.taskQueue.taskName'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.taskName'),
          }),
        },
      },
    },
    {
      field: 'springBeanName',
      title: $t('sys.taskQueue.springBeanName'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {},
      },
    },
    {
      field: 'taskState',
      title: $t('sys.taskQueue.taskState'),
      minWidth: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_task_execution_history_state',
        },
      },
    },
    {
      field: 'finishedTime',
      title: $t('sys.taskQueue.finishedTime'),
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.finishedTime'),
          }),
        },
      },
    },
    {
      field: 'allowMaxErrorCount',
      title: $t('sys.taskQueue.allowMaxErrorCount'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.allowMaxErrorCount'),
          }),
        },
      },
    },
    {
      field: 'errorCount',
      title: $t('sys.taskQueue.errorCount'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.errorCount'),
          }),
        },
      },
    },
    {
      field: 'errorReason',
      title: $t('sys.taskQueue.errorReason'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.errorReason'),
          }),
        },
      },
    },
    {
      field: 'updateTime',
      title: $t('sys.taskQueue.updateTime'),
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.taskQueue.updateTime'),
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
export const historySearchFormSchemas: VbenFormProps = {
  schema: [
    {
      fieldName: 'm_LIKE_taskName',
      label: $t('sys.taskQueue.taskName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.taskName'),
        }),
      } as any,
    },
    {
      fieldName: 'm_IN_taskState',
      label: $t('sys.taskQueue.taskState'),
      component: 'ApiDict',
      componentProps: {
        mode: 'multiple',
        code: 'sys_task_execution_history_state',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.taskQueue.taskState'),
        }),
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
      label: $t('sys.taskQueue.id'),
      component: 'Input',
      hide: true,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.id'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskName',
      label: $t('sys.taskQueue.taskName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.taskName'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'springBeanName',
      label: $t('sys.taskQueue.springBeanName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('sys.taskQueue.springBeanNamePlaceholder'),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'bizId',
      label: $t('sys.taskQueue.bizId'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.bizId'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'taskState',
      label: $t('sys.taskQueue.taskState'),
      component: 'ApiDict',
      componentProps: {
        code: 'sys_task_execution_history_state',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'finishedTime',
      label: $t('sys.taskQueue.finishedTime'),
      component: 'Input',
      componentProps: {
        placeholder: '',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'allowMaxErrorCount',
      label: $t('sys.taskQueue.allowMaxErrorCount'),
      component: 'Input',
      labelWidth: 180,
      defaultValue: 1000,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.allowMaxErrorCount'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorCount',
      label: $t('sys.taskQueue.errorCount'),
      component: 'Input',
      defaultValue: 0,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.errorCount'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'errorReason',
      label: $t('sys.taskQueue.errorReason'),
      labelWidth: 180,
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.errorReason'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'variable',
      label: $t('sys.taskQueue.variable'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.variable'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'createTime',
      label: $t('sys.taskQueue.createTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.createTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'updateTime',
      label: $t('sys.taskQueue.updateTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.taskQueue.updateTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
  ],
};
