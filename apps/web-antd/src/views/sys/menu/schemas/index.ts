import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { h } from 'vue';

import { SUPPORT_LANGUAGES } from '@vben/constants';
import { $t } from '@vben/locales';

import { Icon } from '#/components/icon';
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
      title: $t('sys.menu.menuName'),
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
      title: $t('sys.menu.code'),
      minWidth: 80,
    },
    {
      field: 'type',
      title: $t('sys.menu.menuType'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sys_menu_type',
        },
      },
    },
    { field: 'path', title: $t('sys.menu.routePath'), minWidth: 80 },
    {
      width: 160,
      title: $t('common.operation'),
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
    formItemClass: 'md:col-span-12 sm:col-span-1',
    labelWidth: 110,
  },
  schema: [
    {
      fieldName: 'id',
      label: $t('sys.menu.menuId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'appCode',
      label: $t('sys.menu.appCode'),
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
      label: $t('sys.menu.baseinfo'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('sys.menu.baseinfo');
          },
        };
      },
    },
    {
      fieldName: 'type',
      label: $t('sys.menu.menuType'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.menuType'),
        }),
        code: 'sys_menu_type',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'parentId',
      label: $t('sys.menu.parentName'),
      component: 'ApiTreeSelect',
      componentProps: (values: any) => {
        return {
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.menu.parentName'),
          }),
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
      label: $t('sys.menu.menuName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.menuName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'code',
      label: $t('sys.menu.code'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.code'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'path',
      label: $t('sys.menu.routePath'),
      help: 'route.path',
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.routePath'),
        }),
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
      label: $t('sys.menu.component'),
      help: 'route.component',
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.component'),
        }),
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
      label: $t('sys.menu.openType'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.openType'),
        }),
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
      label: $t('sys.menu.icon'),
      component: 'IconPicker',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.icon'),
        }),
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
      label: $t('sys.menu.url'),
      help: 'url',
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.url'),
        }),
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
      label: $t('sys.menu.sort'),
      component: 'InputNumber',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.sort'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'enabled',
      label: $t('sys.menu.enabled'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.enabled'),
        }),
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'isShow',
      label: $t('sys.menu.isShow'),
      component: 'ApiDict',
      defaultValue: 1,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.isShow'),
        }),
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
      label: $t('sys.menu.synced'),
      component: 'ApiDict',
      defaultValue: 0,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.synced'),
        }),
        code: 'yes_no',
        isBtn: true,
        renderType: 'RadioGroup',
      },
      formItemClass: 'md:col-span-3 sm:col-span-1',
    },
    {
      fieldName: 'isCache',
      label: $t('sys.menu.isCache'),
      component: 'ApiDict',
      defaultValue: 0,
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.isCache'),
        }),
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
      label: $t('sys.menu.extinfo'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('sys.menu.extinfo');
          },
        };
      },
    },
    {
      fieldName: 'ext.activePath',
      label: $t('sys.menu.activePath'),
      help: $t('sys.menu.activePathHelp'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.activePath'),
        }),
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
      label: $t('sys.menu.activeIcon'),
      help: $t('sys.menu.activeIconHelp'),
      component: 'IconPicker',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.menu.activeIcon'),
        }),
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
      label: $t('sys.menu.hideInTab'),
      component: 'RadioGroup',
      help: $t('sys.menu.hideInTabHelp'),
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: $t('common.yes'),
            value: true,
          },
          {
            label: $t('common.no'),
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
      label: $t('sys.menu.hideInBreadcrumb'),
      component: 'RadioGroup',
      help: $t('sys.menu.hideInBreadcrumbHelp'),
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: $t('common.yes'),
            value: true,
          },
          {
            label: $t('common.no'),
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
      label: $t('sys.menu.hideChildrenInMenu'),
      component: 'RadioGroup',
      help: $t('sys.menu.hideChildrenInMenuHelp'),
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: $t('common.yes'),
            value: true,
          },
          {
            label: $t('common.no'),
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
      label: $t('sys.menu.affixTab'),
      component: 'RadioGroup',
      help: $t('sys.menu.affixTabHelp'),
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: $t('common.yes'),
            value: true,
          },
          {
            label: $t('common.no'),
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
      label: $t('sys.menu.ignoreAccess'),
      component: 'RadioGroup',
      help: $t('sys.menu.ignoreAccessHelp'),
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: $t('common.yes'),
            value: true,
          },
          {
            label: $t('common.no'),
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
      label: $t('sys.menu.openInNewWindow'),
      component: 'RadioGroup',
      help: $t('sys.menu.openInNewWindowHelp'),
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: $t('common.yes'),
            value: true,
          },
          {
            label: $t('common.no'),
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
      label: $t('sys.menu.maxNumOfOpenTab'),
      component: 'InputNumber',
      help: $t('sys.menu.maxNumOfOpenTabHelp'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.maxNumOfOpenTab'),
        }),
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
      label: $t('sys.menu.openInNewWindow'),
      component: 'RadioGroup',
      help: $t('sys.menu.noBasicLayoutHelp'),
      componentProps: {
        buttonStyle: 'solid',
        optionType: 'button',
        options: [
          {
            label: $t('common.yes'),
            value: true,
          },
          {
            label: $t('common.no'),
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
      label: $t('sys.menu.query'),
      component: 'KeyValueEditor',
      help: $t('sys.menu.queryHelp'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.menu.query'),
        }),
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
    ...(SUPPORT_LANGUAGES.length > 1
      ? [
          {
            fieldName: 'i18nGroup',
            component: 'Divider',
            label: $t('sys.menu.i18nGroup'),
            formItemClass: 'md:col-span-12 sm:col-span-1',
            componentProps: {},
            hideLabel: true,
            renderComponentContent: () => {
              return {
                default: () => {
                  return $t('sys.menu.i18nGroup');
                },
              };
            },
          },
          ...SUPPORT_LANGUAGES.map((lang) => ({
            fieldName: `ext.i18n.${lang.value}`,
            label: $t('sys.menu.nameI18n', { lang: lang.value }),
            component: 'Input',
            componentProps: {
              placeholder: $t('common.pleaseInput', {
                field: $t('sys.menu.nameI18n', { lang: lang.value }),
              }),
              allowClear: true,
            },
            formItemClass: 'md:col-span-6 sm:col-span-1',
          })),
        ]
      : []),
  ],
};
