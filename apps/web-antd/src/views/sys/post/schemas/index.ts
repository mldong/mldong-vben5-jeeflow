import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { SUPPORT_LANGUAGES } from '@vben/constants';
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
    { field: 'name', title: $t('sys.post.postName'), minWidth: 80 },
    { field: 'code', title: $t('sys.post.uniqueCode'), minWidth: 80 },
    { field: 'sort', title: $t('sys.post.sort'), width: 80 },
    {
      field: 'enabled',
      title: $t('sys.post.enabled'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
    { field: 'remark', title: $t('sys.post.remark'), minWidth: 80 },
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
      component: 'Input',
      fieldName: 'm_LIKE_name',
      label: $t('sys.post.postName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.post.postName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_code',
      label: $t('sys.post.uniqueCode'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.post.uniqueCode'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_enabled',
      label: $t('sys.post.enabled'),
      componentProps: {
        placeholder: $t('sys.post.selectPlaceholder'),
        allowClear: true,
        code: 'yes_no',
        renderType: 'Select',
      },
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
      fieldName: 'id',
      label: $t('sys.post.postId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'name',
      label: $t('sys.post.postName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.post.postName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('sys.post.uniqueCode'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.post.uniqueCode'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'enabled',
      label: $t('sys.post.enabled'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.post.enabled'),
        }),
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'sort',
      label: $t('sys.post.sort'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.post.sort'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'remark',
      label: $t('sys.post.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.post.remark'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    // {
    //   fieldName: 'attachment1',
    //   label: '附件',
    //   component: 'Upload',
    //   help: '分片上传',
    //   componentProps: {
    //     listType: 'text',
    //     multipart: true,
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
    // {
    //   fieldName: 'attachment2',
    //   label: '附件',
    //   component: 'Upload',
    //   help: 'picture',
    //   componentProps: {
    //     listType: 'picture',
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
    // {
    //   fieldName: 'attachment3',
    //   label: '附件',
    //   help: 'picture-card',
    //   component: 'Upload',
    //   componentProps: {
    //     listType: 'picture-card',
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
    // {
    //   fieldName: 'cascader',
    //   label: '级联',
    //   component: 'ApiCascader',
    //   componentProps: {
    //     api: '/sys/dept/tree',
    //     labelField: 'name',
    //     valueField: 'id',
    //   },
    //   formItemClass: 'col-span-12',
    //   detailSpan: 12,
    //   dependencies: {
    //     triggerFields: ['id'],
    //     if: () => {
    //       // 测试上传组件，仅在演示、开发、mock环境下显示
    //       return ['demo', 'development', 'mock'].includes(import.meta.env.MODE);
    //     },
    //   },
    // },
    ...(SUPPORT_LANGUAGES.length > 1
      ? SUPPORT_LANGUAGES.map((lang) => ({
          fieldName: `ext.i18n.${lang.value}`,
          label: $t('sys.post.nameI18n', { lang: lang.value }),
          component: 'Input',
          componentProps: {
            placeholder: $t('common.pleaseInput', {
              field: $t('sys.post.nameI18n', { lang: lang.value }),
            }),
            allowClear: true,
          },
          formItemClass: 'md:col-span-12 sm:col-span-1',
        }))
      : []),
  ],
};
