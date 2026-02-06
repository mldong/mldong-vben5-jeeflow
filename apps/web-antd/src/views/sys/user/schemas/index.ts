import type { VxeGridProps } from '@vben/plugins/vxe-table';

import type { VbenFormProps } from '#/adapter/form';

import { useAccess } from '@vben/access';
import { useIsMobile } from '@vben/hooks';

import { z } from '#/adapter/form';

const { hasAccessByCodes } = useAccess();
const { isMobile } = useIsMobile();
const pcColumns = isMobile.value
  ? []
  : [
      { field: 'deptName', title: '所属部门', minWidth: 80 },
      { field: 'postName', title: '所属岗位', minWidth: 80 },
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
    { field: 'userName', title: '用户名', minWidth: 80 },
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
    { field: 'realName', title: '姓名', minWidth: 80 },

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
      title: '是否锁定',
      width: 80,
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
    { field: 'mobilePhone', title: '手机号码', width: 120 },
    // { field: 'tel', title: '联系电话' },
    {
      width: 160,
      title: '操作',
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
      label: '用户名',
      componentProps: {
        placeholder: '请输入用户名',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_realName',
      label: '姓名',
      componentProps: {
        placeholder: '请输入姓名',
        allowClear: true,
      },
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_mobilePhone',
      label: '手机号码',
      componentProps: {
        placeholder: '请输入手机号码',
        allowClear: true,
      },
    },
    {
      component: 'ApiDict',
      fieldName: 'm_EQ_isLocked',
      label: '是否锁定',
      componentProps: {
        placeholder: '请选择是否锁定',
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
      label: '用户ID',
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
      label: '基础信息',
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return '基础信息';
          },
        };
      },
    },
    {
      fieldName: 'userName',
      label: '用户名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入用户名',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'realName',
      label: '姓名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入姓名',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'password',
      label: '密码',
      component: 'InputPassword',
      help: '5-18位数字、字母、特殊字符组成。',
      componentProps: {
        placeholder: '请输入密码',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: z
        .string()
        .regex(/[\w!@#$%^&*]{5,18}/, '密码由5-18位数字、字母、特殊字符组成。'),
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
      label: '确认密码',
      component: 'InputPassword',
      componentProps: {
        placeholder: '请输入确认密码',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: z
        .string()
        .regex(/[\w!@#$%^&*]{5,18}/, '密码由5-18位数字、字母、特殊字符组成。'),
      dependencies: {
        if({ id }) {
          return !id;
        },
        triggerFields: ['id', 'confirmPassword'],
        rules: (values) => {
          return z
            .string()
            .regex(
              /[\w!@#$%^&*]{5,18}/,
              '密码由5-18位数字、字母、特殊字符组成。',
            )
            .refine(
              (confirmPassword) => {
                return confirmPassword === values.password;
              },
              {
                message: '确认密码必须与密码一致',
              },
            );
        },
      },
      ifDetail: false,
    },
    {
      fieldName: 'nickName',
      label: '昵称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入昵称',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'sex',
      label: '性别',
      component: 'ApiDict',
      defaultValue: 3,
      componentProps: {
        placeholder: '请选择性别',
        code: 'sex',
        renderType: 'RadioGroup',
        isBtn: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'email',
      label: '邮箱',
      component: 'Input',
      componentProps: {
        placeholder: '请输入邮箱',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
    },
    {
      fieldName: 'mobilePhone',
      label: '手机号码',
      component: 'Input',
      componentProps: {
        placeholder: '请输入手机号码',
        allowClear: true,
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'required',
    },
    {
      fieldName: 'otherinfo',
      label: '其他信息',
      component: 'Divider',
      formItemClass: 'md:col-span-12 sm:col-span-1',
      componentProps: {},
      hideLabel: true,
      renderComponentContent: () => {
        return {
          default: () => {
            return '其他信息';
          },
        };
      },
    },
    {
      fieldName: 'deptId',
      label: '所属部门',
      component: 'ApiTreeSelect',
      componentProps: {
        placeholder: '请选择所属部门',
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
      label: '所属岗位',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择所属岗位',
        allowClear: true,
        cache: true,
        api: '/sys/post/select',
      },
      formItemClass: 'md:col-span-6 sm:col-span-1',
      rules: 'selectRequired',
    },
    {
      fieldName: 'roleIdList',
      label: '所属角色',
      component: 'ApiCheckboxClassGroup',
      componentProps: {
        placeholder: '请选择所属角色',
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
      label: '联系电话',
      component: 'Input',
      componentProps: {
        placeholder: '请输入联系电话',
        allowClear: true,
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'avatar',
      label: '头像',
      component: 'Avatar',
      componentProps: {
        placeholder: '请选择头像',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入备注',
      },
      formItemClass: 'md:col-span-12 sm:col-span-1',
    },
  ],
};
