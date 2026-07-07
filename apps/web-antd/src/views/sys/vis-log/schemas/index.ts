import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { h } from 'vue';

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
      title: '名称',
      width: 80,
      slots: {
        default: 'vis_log_name',
      },
    },
    {
      field: 'account',
      title: '访问账号',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入访问账号',
        },
      },
    },
    {
      field: 'message',
      title: '具体消息',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入具体消息',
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
          placeholder: '请输入ip',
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
      title: '浏览器',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入浏览器',
        },
      },
    },
    {
      field: 'os',
      title: '操作系统',
      width: 120,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入操作系统',
        },
      },
    },
    {
      field: 'visType',
      title: '访问类型',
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
      title: '是否成功',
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
                return e.row.success === 'Y' ? '是' : '否';
              },
            },
          );
        },
      },
    },
    {
      field: 'visTime',
      title: '访问时间',
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: '请输入访问时间',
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
      label: '访问时间',
      component: 'RangePicker',
      componentProps: {
        placeholder: ['请选择开始时间', '请选择结束时间'],
        valueFormat: 'YYYY-MM-DD',
      } as any,
    },
    {
      fieldName: 'm_EQ_account',
      label: '登录账号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入登录账号',
      } as any,
    },
    {
      fieldName: 'm_IN_visType',
      label: '访问类型',
      component: 'ApiDict',
      componentProps: {
        placeholder: '请选择访问类型',
        code: 'sys_vis_log_vis_type',
        mode: 'multiple',
      } as any,
    },
    {
      fieldName: 'm_LIKE_name',
      label: '名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入名称',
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
      label: '名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入名称',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'account',
      label: '访问账号',
      component: 'Input',
      componentProps: {
        placeholder: '请输入访问账号',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'ip',
      label: 'ip',
      component: 'Input',
      componentProps: {
        placeholder: '请输入ip',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'location',
      label: '地址',
      component: 'Input',
      componentProps: {
        placeholder: '请输入地址',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'browser',
      label: '浏览器',
      component: 'Input',
      componentProps: {
        placeholder: '请输入浏览器',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'os',
      label: '操作系统',
      component: 'Input',
      componentProps: {
        placeholder: '请输入操作系统',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'visType',
      label: '访问类型',
      component: 'ApiDict',
      componentProps: {
        placeholder: '请输入访问类型',
        code: 'sys_vis_log_vis_type',
      } as any,
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'success',
      label: '是否成功',
      component: 'Input',
      componentProps: {
        placeholder: '请输入是否成功',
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
              return value === 'Y' ? '是' : '否';
            },
          },
        );
      },
    },
    {
      fieldName: 'visTime',
      label: '访问时间',
      component: 'Input',
      componentProps: {
        placeholder: '请输入访问时间',
      } as any,
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },

    {
      fieldName: 'message',
      label: '具体消息',
      component: 'Input',
      componentProps: {
        placeholder: '请输入具体消息',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'signValue',
      label: '签名数据',
      component: 'Input',
      componentProps: {
        placeholder: '请输入签名数据',
      } as any,
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
