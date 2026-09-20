import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { useAccess } from '@vben/access';
import { useIsMobile } from '@vben/hooks';
import { $t } from '@vben/locales';

import { z } from '#/adapter/form';

const { hasAccessByCodes } = useAccess();
const { isMobile } = useIsMobile();
const pcColumns = isMobile.value
  ? []
  : [
      { field: 'deptName', title: $t('sys.user.deptName'), minWidth: 80 },
      { field: 'postName', title: $t('sys.user.postName'), minWidth: 80 },
    ];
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
    ...pcColumns,
    { field: 'userName', title: $t('sys.user.userName'), minWidth: 80 },
    // {
    //   field: 'roleIds',
    //   title: '所属角色',
    //   cellRender: {
    //     name: 'ApiSelect',
    //     props: {
    //       api: '/sys/role/select',
    //     },
    //   },
    // },
    { field: 'realName', title: $t('sys.user.realName'), minWidth: 80 },

    // { field: 'nickName', title: '昵称' },
    // {
    //   field: 'sex',
    //   title: '性别',
    //   cellRender: {
    //     name: 'ApiDict',
    //     props: {
    //       code: 'sex',
    //     },
    //   },
    // },
    {
      field: 'isLocked',
      title: $t('sys.user.isLocked'),
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
    { field: 'mobilePhone', title: $t('sys.user.mobilePhone'), width: 120 },
    // { field: 'tel', title: '联系电话' },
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
      fieldName: 'm_LIKE_userName',
      label: $t('sys.user.userName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.userName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_realName',
      label: $t('sys.user.realName'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.realName'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_mobilePhone',
      label: $t('sys.user.mobilePhone'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.mobilePhone'),
        }),
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_isLocked',
      label: $t('sys.user.isLocked'),
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.user.isLocked'),
        }),
        allowClear: true,
        code: 'yes_no',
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
      label: $t('sys.user.userId'),
      component: 'Input',
      ifDetail: false,
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'baseinfo',
      component: 'Divider',
      label: $t('sys.user.baseinfo'),
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('sys.user.baseinfo');
          },
        };
      },
    },
    {
      fieldName: 'userName',
      label: $t('sys.user.userName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.userName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'realName',
      label: $t('sys.user.realName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.realName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'password',
      label: $t('sys.user.password'),
      component: 'InputPassword',
      help: $t('sys.user.passwordHelp'),
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.password'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: z
        .string()
        .regex(/[\w!@#$%^&*]{5,18}/, $t('sys.user.passwordRule')),
      dependencies: {
        if({ id }) {
          return !id;
        },
        triggerFields: ['id'],
      },
      ifDetail: false,
    },
    {
      fieldName: 'confirmPassword',
      label: $t('sys.user.confirmPassword'),
      component: 'InputPassword',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.confirmPassword'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: z
        .string()
        .regex(/[\w!@#$%^&*]{5,18}/, $t('sys.user.passwordRule')),
      dependencies: {
        if({ id }) {
          return !id;
        },
        triggerFields: ['id', 'confirmPassword'],
        rules: (values) => {
          return z
            .string()
            .regex(/[\w!@#$%^&*]{5,18}/, $t('sys.user.passwordRule'))
            .refine(
              (confirmPassword) => {
                return confirmPassword === values.password;
              },
              {
                message: $t('sys.user.confirmPasswordMismatch'),
              },
            );
        },
      },
      ifDetail: false,
    },
    {
      fieldName: 'nickName',
      label: $t('sys.user.nickName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.nickName'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'sex',
      label: $t('sys.user.sex'),
      component: 'ApiDict',
      defaultValue: 3,
      componentProps: {
        placeholder: $t('common.pleaseSelect', { field: $t('sys.user.sex') }),
        code: 'sex',
        renderType: 'RadioGroup',
        isBtn: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'email',
      label: $t('sys.user.email'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', { field: $t('sys.user.email') }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'mobilePhone',
      label: $t('sys.user.mobilePhone'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.user.mobilePhone'),
        }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'otherinfo',
      label: $t('sys.user.otherinfo'),
      component: 'Divider',
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return $t('sys.user.otherinfo');
          },
        };
      },
    },
    {
      fieldName: 'deptId',
      label: $t('sys.user.deptName'),
      component: 'ApiTreeSelect',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.user.deptName'),
        }),
        allowClear: true,
        api: '/sys/dept/tree',
        labelField: 'name',
        valueField: 'id',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'postId',
      label: $t('sys.user.postName'),
      component: 'ApiSelect',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.user.postName'),
        }),
        allowClear: true,
        cache: true,
        api: '/sys/post/select',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'roleIdList',
      label: $t('sys.user.ownedRoles'),
      component: 'ApiCheckboxClassGroup',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.user.ownedRoles'),
        }),
        allowClear: true,
        cache: false,
        api: '/sys/role/select',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
      rules: 'selectRequired',
      dependencies: {
        if() {
          return hasAccessByCodes(['admin', 'sys:user:grantRole']);
        },
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'tel',
      label: $t('sys.user.tel'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', { field: $t('sys.user.tel') }),
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'avatar',
      label: $t('sys.user.avatar'),
      component: 'Avatar',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.user.avatar'),
        }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'remark',
      label: $t('sys.user.remark'),
      component: 'Textarea',
      componentProps: {
        placeholder: $t('common.pleaseInput', { field: $t('sys.user.remark') }),
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
