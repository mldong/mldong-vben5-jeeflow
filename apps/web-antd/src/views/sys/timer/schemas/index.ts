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
    { field: 'actionClass', title: $t('sys.timer.actionClass'), minWidth: 80 },
    { field: 'cron', title: $t('sys.timer.cron'), minWidth: 80 },
    { field: 'redisCron', title: $t('sys.timer.redisCron'), minWidth: 80 },
    {
      field: 'state',
      title: $t('sys.timer.state'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_timer_state',
        },
      },
    },
    { field: 'remark', title: $t('sys.timer.remark'), minWidth: 80 },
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
      fieldName: 'keywords',
      label: $t('sys.timer.keywords'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.timer.keywords'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_state',
      label: $t('sys.timer.state'),
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.timer.state'),
        }),
        allowClear: true,
        code: 'sys_timer_state',
        renderType: 'Select',
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_enabled',
      label: $t('sys.timer.enabled'),
      componentProps: {
        placeholder: $t('sys.timer.selectPlaceholder'),
        allowClear: true,
        code: 'sys_timer_state',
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
      label: $t('sys.timer.id'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'timerName',
      label: $t('sys.timer.timerName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.timer.timerName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'actionClass',
      label: $t('sys.timer.actionClass'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.timer.actionClass'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'state',
      label: $t('sys.timer.state'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('sys.timer.selectPlaceholder'),
        code: 'sys_timer_state',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'cron',
      label: $t('sys.timer.cron'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.timer.cron'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        if() {
          return false;
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'redisCron',
      label: $t('sys.timer.redisCron'),
      component: 'Input',
      help: $t('sys.timer.cronHelp'),
      componentProps: {
        placeholder: $t('sys.timer.expressionPlaceholder'),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
      dependencies: {
        disabled(values) {
          // 运行状态不允许修改
          return values.state === 1;
        },
        triggerFields: ['state'],
      },
    },
    {
      fieldName: 'remark',
      label: $t('sys.timer.remark'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.timer.remark'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'required',
    },
  ],
};
