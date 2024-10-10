import type { VbenFormProps, VxeGridProps } from '#/adapter';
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
    { field: 'userName', title: '用户名' },
    {
      field: 'roleIds',
      title: '所属角色',
      cellRender: {
        name: 'ApiSelect',
        props: {
          api: '/sys/role/select',
        },
      },
    },
    { field: 'realName', title: '姓名' },
    { field: 'nickName', title: '昵称' },
    {
      field: 'sex',
      title: '性别',
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'sex',
        },
      },
    },
    {
      field: 'isLocked',
      title: '是否锁定',
      cellRender: {
        name: 'ApiDict',
        props: {
          code: 'yes_no',
        },
      },
    },
    { field: 'mobilePhone', title: '手机号码' },
    { field: 'tel', title: '联系电话' },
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
  wrapperClass: 'grid-cols-12', // 24栅格,
  commonConfig: {
    formItemClass: 'col-span-3',
  },
  schema: [
    {
      component: 'Input',
      fieldName: 'm_LIKE_userName',
      label: '用户名',
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_realName',
      label: '姓名',
    },
    {
      component: 'Input',
      fieldName: 'm_LIKE_mobilePhone',
      label: '手机号码',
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
      fieldName: 'userName',
      label: '用户名',
      component: 'Input',
      componentProps: {
        placeholder: '请输入用户名',
        allowClear: true,
      },
      formItemClass: 'col-span-6',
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
      formItemClass: 'col-span-6',
      rules: 'required',
    },
    {
      fieldName: 'password',
      label: '密码',
      component: 'InputPassword',
      componentProps: {
        placeholder: '请输入密码',
        allowClear: true,
      },
      formItemClass: 'col-span-6',
      rules: 'required',
    },
    {
      fieldName: 'confirmPassword',
      label: '确认密码',
      component: 'InputPassword',
      componentProps: {
        placeholder: '请输入确认密码',
        allowClear: true,
      },
      formItemClass: 'col-span-6',
      rules: 'required',
    },
    {
      fieldName: 'nickName',
      label: '昵称',
      component: 'Input',
      componentProps: {
        placeholder: '请输入昵称',
        allowClear: true,
      },
      formItemClass: 'col-span-6',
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
      formItemClass: 'col-span-6',
    },
    {
      fieldName: 'email',
      label: '邮箱',
      component: 'Input',
      componentProps: {
        placeholder: '请输入邮箱',
        allowClear: true,
      },
      formItemClass: 'col-span-6',
    },
    {
      fieldName: 'mobilePhone',
      label: '手机号码',
      component: 'Input',
      componentProps: {
        placeholder: '请输入手机号码',
        allowClear: true,
      },
      formItemClass: 'col-span-6',
      rules: 'required',
    },
    {
      fieldName: 'tel',
      label: '联系电话',
      component: 'Input',
      componentProps: {
        placeholder: '请输入联系电话',
        allowClear: true,
      },
      formItemClass: 'col-span-6',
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
      formItemClass: 'col-span-6',
      rules: 'selectRequired',
    },
    {
      fieldName: 'postId',
      label: '所属岗位',
      component: 'ApiSelect',
      componentProps: {
        placeholder: '请选择所属岗位',
        allowClear: true,
        api: '/sys/post/select',
      },
      formItemClass: 'col-span-6',
      rules: 'selectRequired',
    },
    // {
    //   fieldName: 'avatar',
    //   label: '头像',
    //   component: 'Upload',
    //   componentProps: {
    //     placeholder: '请选择头像',
    //   },
    //   formItemClass: 'col-span-12',
    // },
    {
      fieldName: 'remark',
      label: '备注',
      component: 'Textarea',
      componentProps: {
        placeholder: '请输入备注',
      },
      formItemClass: 'col-span-12',
    },
  ],
};
