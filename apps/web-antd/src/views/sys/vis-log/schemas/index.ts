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
      title: $t('sys.visLog.name'),
      width: 80,
      slots: {
        default: 'vis_log_name',
      },
    },
    {
      field: 'account',
      title: $t('sys.visLog.account'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.visLog.account'),
          }),
        },
      },
    },
    {
      field: 'message',
      title: $t('sys.visLog.message'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.visLog.message'),
          }),
        },
      },
    },
    {
      field: 'ip',
      title: 'ip',
      width: 110,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.visLog.ip'),
          }),
        },
      },
    },
    // {
    //   field: 'location',
    //   title: '地址',
    //   minWidth: 80,
    //   cellRender: {
    //     name: 'Input',
    //     props: {
    //       placeholder: "请输入地址",
    //     },
    //   },
    // },
    {
      field: 'browser',
      title: $t('sys.visLog.browser'),
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.visLog.browser'),
          }),
        },
      },
    },
    {
      field: 'os',
      title: $t('sys.visLog.os'),
      width: 120,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.visLog.os'),
          }),
        },
      },
    },
    {
      field: 'visType',
      title: $t('sys.visLog.visType'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_vis_log_vis_type',
        },
      },
    },
    {
      field: 'success',
      title: $t('sys.visLog.success'),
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
      field: 'visTime',
      title: $t('sys.visLog.visTime'),
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: $t('common.pleaseInput', {
            field: $t('sys.visLog.visTime'),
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
      fieldName: 'm_BT_visTime',
      label: $t('sys.visLog.visTime'),
      component: 'RangePicker',
      componentProps: {
        placeholder: [
          $t('sys.visLog.startTimePlaceholder'),
          $t('sys.visLog.endTimePlaceholder'),
        ],
        valueFormat: 'YYYY-MM-DD',
      } as any,
    },
    {
      fieldName: 'm_EQ_account',
      label: $t('sys.visLog.loginAccount'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.loginAccount'),
        }),
      } as any,
    },
    {
      fieldName: 'm_IN_visType',
      label: $t('sys.visLog.visType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.visLog.visType'),
        }),
        code: 'sys_vis_log_vis_type',
        mode: 'multiple',
      } as any,
    },
    {
      fieldName: 'm_LIKE_name',
      label: $t('sys.visLog.name'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.name'),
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
      label: $t('sys.visLog.name'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.name'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'account',
      label: $t('sys.visLog.account'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.account'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'ip',
      label: 'ip',
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.ip'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'location',
      label: $t('sys.visLog.location'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.location'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'browser',
      label: $t('sys.visLog.browser'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.browser'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'os',
      label: $t('sys.visLog.os'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.os'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'visType',
      label: $t('sys.visLog.visType'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.visType'),
        }),
        code: 'sys_vis_log_vis_type',
      } as any,
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'success',
      label: $t('sys.visLog.success'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.success'),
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
      fieldName: 'visTime',
      label: $t('sys.visLog.visTime'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.visTime'),
        }),
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },

    {
      fieldName: 'message',
      label: $t('sys.visLog.message'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.message'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'signValue',
      label: $t('sys.visLog.signValue'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.visLog.signValue'),
        }),
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
