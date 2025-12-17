/* eslint-disable prettier/prettier */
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
      minWidth: 80,
      slots: {
        default: 'vis_log_name'
      }
    },
    {
      field: 'account',
      title: '操作账号',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入访问账号",
        },
      },
    },
    {
      field: 'opType',
      title: '操作类型',
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_op_log_op_type',
          placeholder: "请输入操作类型",
        },
      },
    },
     {
          field: 'success',
          title: '是否成功',
          width: 80,
          slots:{
            default(e){
              return h(Tag, {
                size: 'small',
                color: e.row.success ==='Y'?'success':'error',
                bordered: false,
              }, {
                default(){
                  return e.row.success ==='Y'?'是':'否'
                }
              })
            }
          }
        },
    {
      field: 'ip',
      title: 'ip',
      width: 110,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入ip",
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
      title: '浏览器',
      maxWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入浏览器",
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
          placeholder: "请输入操作系统",
        },
      },
    },
    {
      field: 'url',
      title: '请求地址',
      minWidth: 80,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入请求地址",
        },
      },
    },
    {
      field: 'opTime',
      title: '操作时间',
      width: 140,
      cellRender: {
        name: 'Input',
        props: {
          placeholder: "请输入操作时间",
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
      label: '操作时间',
      component: 'RangePicker',
      componentProps: {
        placeholder: ["请选择开始时间", "请选择结束时间"],
        valueFormat: 'YYYY-MM-DD',
      } as any,
    },
    {
      fieldName: 'm_EQ_account',
      label: '登录账号',
      component: 'Input',
      componentProps: {
        placeholder: "请输入登录账号",
      } as any,
    },
    {
      fieldName: 'm_IN_visType',
      label: '访问类型',
      component: 'ApiDict',
      componentProps: {
        placeholder: "请选择访问类型",
        code: 'sys_op_log_op_type',
        mode: 'multiple'
      } as any,
    },
    {
      fieldName: 'm_LIKE_name',
      label: '名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入名称",
      } as any,
    },
    {
      fieldName: 'm_EQ_url',
      label: '请求地址',
      component: 'Input',
      componentProps: {
        placeholder: "请输入请求地址",
      } as any,
    },
    {
      fieldName: 'm_EQ_requestNo',
      label: '请求编号',
      component: 'Input',
      componentProps: {
        placeholder: "请输入请求编号",
      } as any,
    },
  ],
};
// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'grid-cols-12', // 24栅格,
  commonConfig: {
    formItemClass: 'col-span-12',
  },
  schema: [
    {
      fieldName: 'name',
      label: '名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入名称",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'account',
      label: '访问账号',
      component: 'Input',
      componentProps: {
        placeholder: "请输入访问账号",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'ip',
      label: 'ip',
      component: 'Input',
      componentProps: {
        placeholder: "请输入ip",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'location',
      label: '地址',
      component: 'Input',
      componentProps: {
        placeholder: "请输入地址",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'browser',
      label: '浏览器',
      component: 'Input',
      componentProps: {
        placeholder: "请输入浏览器",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'os',
      label: '操作系统',
      component: 'Input',
      componentProps: {
        placeholder: "请输入操作系统",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'opType',
      label: '操作类型',
      component: 'ApiDict',
      componentProps: {
        placeholder: "请输入操作类型",
        code: 'sys_op_log_op_type',
      } as any,
      formItemClass: 'col-span-3',
      detailSpan: 3,
    },
    {
      fieldName: 'success',
      label: '是否成功',
      component: 'Input',
      componentProps: {
        placeholder: "请输入是否成功",
      } as any,
      formItemClass: 'col-span-3',
      detailSpan: 3,
      render(value){
        return h(Tag, {
            size: 'small',
            color: value ==='Y'?'success':'error',
            bordered: false,
          }, {
            default(){
              return value ==='Y'?'是':'否'
            }
          })
      }
    },
    {
      fieldName: 'opTime',
      label: '操作时间',
      component: 'Input',
      componentProps: {
        placeholder: "请输入操作时间",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    
    {
      fieldName: 'url',
      label: '请求地址',
      component: 'Input',
      componentProps: {
        placeholder: "请输入请求地址",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
     {
      fieldName: 'reqMethod',
      label: '请求方式',
      component: 'Input',
      componentProps: {
        placeholder: "请输入请求方式",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    
    {
      fieldName: 'className',
      label: '类名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入类名称",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'methodName',
      label: '方法名称',
      component: 'Input',
      componentProps: {
        placeholder: "请输入方法名称",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
   
    {
      fieldName: 'playUserAccount',
      label: '扮演者账号',
      component: 'Input',
      componentProps: {
        placeholder: "请输入扮演者账号",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'requestNo',
      label: '请求编号',
      component: 'Input',
      componentProps: {
        placeholder: "请输入请求编号",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'message',
      label: '具体消息',
      component: 'Input',
      componentProps: {
        placeholder: "请输入具体消息",
      } as any,
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    
    {
      fieldName: 'param',
      label: '请求参数',
      component: 'Input',
      componentProps: {
        placeholder: "请输入请求参数",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'result',
      label: '返回结果',
      component: 'Input',
      componentProps: {
        placeholder: "请输入返回结果",
      } as any,
      formItemClass: 'col-span-6',
      detailSpan: 6,
    },
    {
      fieldName: 'signValue',
      label: '签名数据',
      component: 'Input',
      componentProps: {
        placeholder: "请输入签名数据",
      } as any,
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
  ],
};
