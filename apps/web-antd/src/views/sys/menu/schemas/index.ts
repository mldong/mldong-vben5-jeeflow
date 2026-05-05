import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { h } from 'vue';

import { Icon } from '#/components/icon';
import { $t } from '#/locales';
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
      title: '菜单名称',
      treeNode: true,
      minWidth: 80,
      align: 'left',
      slots: {
        default: ({ row }) => {
          return row.icon
            ? h('span', {}, [
                h(Icon, {
                  icon: row.icon,
                }),
                h(
                  'span',
                  {
                    style: {
                      paddingLeft: '6px',
                    },
                  },
                  $t(row.name),
                ),
              ])
            : h('span', {}, $t(row.name));
        },
      },
    },
    {
      field: 'code',
      title: '唯一编码',
      minWidth: 80,
    },
    {
      field: 'type',
      title: '菜单类型',
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_menu_type',
        },
      },
    },
    { field: 'path', title: '路由/接口地址', minWidth: 80 },
    {
      width: 160,
      title: '操作',
      align: 'center',
      slots: { default: 'ACTION' },
      fixed: 'right',
    },
  ],
};
// 表单参数定义
export const formSchamas: VbenFormProps = {
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1', // 24栅格,
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0',
    labelWidth: 110,
  },
  schema: [
    {
      fieldName: 'id',
      label: '菜单ID',
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'appCode',
      label: '应用编码',
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['appCode'],
      },
    },
    {
      fieldName: 'baseinfo',
      component: 'Divider',
      label: '基本信息',
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return '基本信息';
          },
        };
      },
    },
    {
      fieldName: 'type',
      label: '菜单类型',
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: '请选择菜单类型',
        code: 'sys_menu_type',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'parentId',
      label: '所属上级',
      component: 'ApiTreeSelect',
      componentProps: (values: any) => {
        return {
          placeholder: '请选择所属上级',
          allowClear: true,
          api: '/sys/menu/tree',
          labelField: 'name',
          valueField: 'id',
          params: {
            m_EQ_appCode: values.appCode,
          },
        };
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'name',
      label: '菜单名称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入菜单名称',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: '唯一编码',
      component: 'Input',
      componentProps: {
        placeholder: '请输入唯一编码',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'path',
      label: '路由/接口地址',
      help: 'route.path',
      component: 'Input',
      componentProps: {
        placeholder: '请输入路由/接口地址',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 路由/接口地址只有目录、菜单、接口才需配置
          return ![1, 2, 4].includes(values.type);
        },
      },
    },
    {
      fieldName: 'component',
      label: '组件地址',
      help: 'route.component',
      component: 'Input',
      componentProps: {
        placeholder: '请输入组件地址',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 组件地址只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'openType',
      label: '打开方式',
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: '请选择打开方式',
        code: 'sys_menu_open_type',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 打开方式只有菜单==2才需配置
          return values.type !== 2;
        },
      },
    },
    {
      fieldName: 'icon',
      label: '图标',
      component: 'IconPicker',
      componentProps: {
        placeholder: '请选择图标',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 图标只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'url',
      label: '内外链地址',
      help: 'url',
      component: 'Input',
      componentProps: {
        placeholder: '请输入内外链地址',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['openType'],
        disabled: (values) => {
          // 内外链地址只有目录、菜单才需配置
          return ![2, 3].includes(values.openType);
        },
      },
    },
    {
      fieldName: 'sort',
      label: '排序',
      component: 'InputNumber',
      componentProps: {
        placeholder: '请输入排序',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'enabled',
      label: '是否启用',
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: '请选择是否启用',
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'isShow',
      label: '是否显示',
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: '请选择是否显示',
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 是否显示只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'isSync',
      label: '是否同步',
      component: 'ApiDict',
      defaultValue: 0,
      componentProps: {
        placeholder: '请选择是否同步',
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'isCache',
      label: '是否缓存',
      component: 'ApiDict',
      defaultValue: 0,
      componentProps: {
        placeholder: '请选择是否缓存',
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 是否缓存只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'extinfo',
      component: 'Divider',
      label: '扩展信息',
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return '扩展信息';
          },
        };
      },
    },
    {
      fieldName: 'ext.activePath',
      label: '激活路径',
      help: '用于配置当前激活的菜单，有时候页面没有显示在菜单内，需要激活父级菜单时使用。',
      component: 'Input',
      componentProps: {
        placeholder: '请输入激活路径',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 图标只有菜单才需配置
          return ![2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.activeIcon',
      label: '激活图标',
      help: '用于配置页面的激活图标，会在菜单中显示。',
      component: 'IconPicker',
      componentProps: {
        placeholder: '请选择激活图标',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 图标只有菜单才需配置
          return ![2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.hideInTab',
      label: '标签栏中隐藏',
      component: 'RadioGroup',
      help: '用于配置页面是否在标签页中隐藏，隐藏后页面不会在标签页中显示。',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.hideInBreadcrumb',
      label: '面包屑中隐藏',
      component: 'RadioGroup',
      help: '用于配置页面是否在面包屑中隐藏，隐藏后页面不会在面包屑中显示。',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.hideChildrenInMenu',
      label: '隐藏子菜单',
      component: 'RadioGroup',
      help: '用于配置页面的子页面是否在菜单中隐藏，隐藏后子页面不会在菜单中显示。',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.affixTab',
      label: '固定在标签',
      component: 'RadioGroup',
      help: '用于配置页面是否固定标签页，固定后页面不可关闭。',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有菜单才需配置
          return ![2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.ignoreAccess',
      label: '忽略权限',
      component: 'RadioGroup',
      help: '用于配置页面是否忽略权限，直接可以访问。',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有菜单才需配置
          return ![2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.openInNewWindow',
      label: '新窗口打开',
      component: 'RadioGroup',
      help: '设置为 true 时，会在新窗口打开页面。',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有菜单才需配置
          return ![2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.maxNumOfOpenTab',
      label: '标签页数',
      component: 'InputNumber',
      help: '用于配置标签页最大打开数量，设置后会在打开新标签页时自动关闭最早打开的标签页(仅在打开同名标签页时生效)',
      componentProps: {
        placeholder: '请输入标签页数',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有菜单才需配置
          return ![2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.noBasicLayout',
      label: '新窗口打开',
      component: 'RadioGroup',
      help: '设置为 true 用于配置当前路由不使用基础布局，仅在顶级时生效。默认情况下，所有的路由都会被包裹在基础布局中（包含顶部以及侧边等导航部件）',
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: '是',
            value: true,
          },
          {
            label: '否',
            value: false,
          },
        ],
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有目录、菜单才需配置
          return ![1, 2].includes(values.type);
        },
      },
    },
    {
      fieldName: 'ext.query',
      label: '菜单参数',
      component: 'KeyValueEditor',
      help: '用于配置页面的菜单参数，会在菜单中传递给页面。',
      componentProps: {
        placeholder: '请输入菜单参数',
        allowClear: true,
      },
      formItemClass: 'md:col-span-9 sm:col-span-1',
      dependencies: {
        triggerFields: ['type'],
        disabled: (values) => {
          // 只有菜单才需配置
          return ![2].includes(values.type);
        },
      },
    },
  ],
};
