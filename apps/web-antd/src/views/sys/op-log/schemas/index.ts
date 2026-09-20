import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { h } from 'vue';

import { $t } from '@vben/locales';

import { Tag } from 'ant-design-vue';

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
    {
      field: 'name',
      title: $t('sys.opLog.name'),
      minWidth: 80,
      slots: {
        default: 'vis_log_name',
      },
    },
    {
      field: 'account',
      title: $t('sys.opLog.account'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.opLog.visitAccount'),
          }),
        },
      },
    },
    {
      field: 'opType',
      title: $t('sys.opLog.opType'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_op_log_op_type',
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.opLog.opType'),
          }),
        },
      },
    },
    {
      field: 'success',
      title: $t('sys.opLog.success'),
      width: 80,
      slots: {
        default(e) {
          return h(
            Tag,
            {
              size: 'small',
              color: e.row.success === 'Y' ? 'success' : 'error',
              bordered: false,
            },
            {
              default() {
                return e.row.success === 'Y'
                  ? $t('common.yes')
                  : $t('common.no');
              },
            },
          );
        },
      },
    },
    {
      field: 'ip',
      title: $t('sys.opLog.ip'),
      width: 110,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', { field: $t('sys.opLog.ip') }),
        },
      },
    },
    // {
    //   field: 'location',
    //   title: '地址',
    //   maxWidth: 80,
    //   cellRender: {
    //     name: 'Input',
    //     props: {
    //       placeholder: "请输入地址",
    //     },
    //   },
    // },
    {
      field: 'browser',
      title: $t('sys.opLog.browser'),
      maxWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.opLog.browser'),
          }),
        },
      },
    },
    {
      field: 'os',
      title: $t('sys.opLog.os'),
      width: 120,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.opLog.os'),
          }),
        },
      },
    },
    {
      field: 'url',
      title: $t('sys.opLog.url'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.opLog.url'),
          }),
        },
      },
    },
    {
      field: 'opTime',
      title: $t('sys.opLog.opTime'),
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.opLog.opTime'),
          }),
        },
      },
    },
  ],
};
// 搜索表单参数定义
export const searchFormSchemas: VbenFormProps = {
  schema: [
    {
      fieldName: 'm_BT_opTime',
      label: $t('sys.opLog.opTime'),
      component: 'RangePicker',
      componentProps: {
        placeholder: [$t('sys.opLog.startTime'), $t('sys.opLog.endTime')],
        valueFormat: 'YYYY-MM-DD',
      } as any,
    },
    {
      fieldName: 'm_EQ_account',
      label: $t('sys.opLog.loginAccount'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.loginAccount'),
        }),
      } as any,
    },
    {
      fieldName: 'm_IN_visType',
      label: $t('sys.opLog.visitType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.opLog.visitType'),
        }),
        code: 'sys_op_log_op_type',
        mode: 'multiple',
      } as any,
    },
    {
      fieldName: 'm_LIKE_name',
      label: $t('sys.opLog.name'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.name'),
        }),
      } as any,
    },
    {
      fieldName: 'm_EQ_url',
      label: $t('sys.opLog.url'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.url'),
        }),
      } as any,
    },
    {
      fieldName: 'm_EQ_requestNo',
      label: $t('sys.opLog.requestNo'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.requestNo'),
        }),
      } as any,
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
      fieldName: 'name',
      label: $t('sys.opLog.name'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.name'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'account',
      label: $t('sys.opLog.visitAccount'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.visitAccount'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'ip',
      label: $t('sys.opLog.ip'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', { field: $t('sys.opLog.ip') }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'location',
      label: $t('sys.opLog.location'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.location'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'browser',
      label: $t('sys.opLog.browser'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.browser'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'os',
      label: $t('sys.opLog.os'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.os'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'opType',
      label: $t('sys.opLog.opType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.opType'),
        }),
        code: 'sys_op_log_op_type',
      } as any,
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'success',
      label: $t('sys.opLog.success'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.success'),
        }),
      } as any,
      formItemClass: 'md:col-span-3 sm:col-span-1',
      render(value) {
        return h(
          Tag,
          {
            size: 'small',
            color: value === 'Y' ? 'success' : 'error',
            bordered: false,
          },
          {
            default() {
              return value === 'Y' ? $t('common.yes') : $t('common.no');
            },
          },
        );
      },
    },
    {
      fieldName: 'opTime',
      label: $t('sys.opLog.opTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.opTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },

    {
      fieldName: 'url',
      label: $t('sys.opLog.url'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.url'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'reqMethod',
      label: $t('sys.opLog.reqMethod'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.reqMethod'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },

    {
      fieldName: 'className',
      label: $t('sys.opLog.className'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.className'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'methodName',
      label: $t('sys.opLog.methodName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.methodName'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },

    {
      fieldName: 'playUserAccount',
      label: $t('sys.opLog.playUserAccount'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.playUserAccount'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'requestNo',
      label: $t('sys.opLog.requestNo'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.requestNo'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'message',
      label: $t('sys.opLog.message'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.message'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },

    {
      fieldName: 'param',
      label: $t('sys.opLog.param'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.param'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'result',
      label: $t('sys.opLog.result'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.result'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'signValue',
      label: $t('sys.opLog.signValue'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.opLog.signValue'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
