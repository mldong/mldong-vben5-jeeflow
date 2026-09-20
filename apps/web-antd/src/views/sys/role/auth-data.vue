<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenDrawer, useVbenForm } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { grantDataScope } from '#/api/sys/role';

const record = ref();
const isSave = ref(false);
const [AuthDataForm, formApi] = useVbenForm({
  showDefaultActions: false,
  wrapperClass: 'grid-cols-12', // 24栅格,
  commonConfig: {
    formItemClass: 'col-span-12',
    labelWidth: 80,
  },
  schema: [
    {
      fieldName: 'id',
      label: $t('sys.role.roleId'),
      component: 'Input',
      dependencies: {
        show: false,
        triggerFields: ['id'],
      },
    },
    {
      fieldName: 'name',
      label: $t('sys.role.roleName'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.role.roleName'),
        }),
        allowClear: true,
        disabled: true,
      },
      detailSpan: 12,
    },
    {
      fieldName: 'code',
      label: $t('sys.role.code'),
      component: 'Input',
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('sys.role.code'),
        }),
        allowClear: true,
        disabled: true,
      },
      detailSpan: 12,
    },
    {
      fieldName: 'dataScope',
      label: $t('sys.role.dataScope'),
      component: 'ApiDict',
      componentProps: {
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.role.dataScope'),
        }),
        allowClear: true,
        code: 'sys_role_data_scope',
      },
      formItemClass: 'col-span-12',
      detailSpan: 12,
    },
    {
      fieldName: 'deptIdList',
      label: $t('sys.role.dataPermission'),
      component: 'ApiTreeSelect',
      componentProps: (values) => {
        return {
          placeholder: $t('common.pleaseSelect', {
            field: $t('sys.role.dataPermission'),
          }),
          allowClear: true,
          api: '/sys/dept/tree',
          labelField: 'name',
          valueField: 'id',
          labelInValue: false,
          multiple: true,
          treeCheckable: true,
          maxTagCount: 1000,
          treeCheckStrictly: values.treeCheckStrictly !== 1,
        };
      },
      dependencies: {
        triggerFields: ['dataScope'],
        if({ dataScope }) {
          return dataScope === 2;
        },
      },
      formItemClass: 'col-span-8',
      detailSpan: 8,
    },
    {
      fieldName: 'treeCheckStrictly',
      label: $t('sys.role.parentChildLink'),
      component: 'ApiDict',
      defaultValue: 0,
      componentProps: {
        renderType: 'RadioGroup',
        allowClear: true,
        code: 'yes_no',
        isBtn: true,
      },
      formItemClass: 'col-span-4',
      detailSpan: 4,
      dependencies: {
        triggerFields: ['dataScope'],
        if({ dataScope }) {
          return dataScope === 2;
        },
      },
    },
  ],
});
const [Drawer, DrawerApi] = useVbenDrawer({
  destroyOnClose: true,
  onOpenChange(isOpen) {
    record.value = isOpen ? DrawerApi.getData()?.record : {};
    if (isOpen) {
      isSave.value = false;
      formApi.setValues({
        id: record.value.id,
        name: record.value.name,
        code: record.value.code,
        dataScope: record.value.dataScope,
        deptIdList: record.value.deptIdList || [],
      });
    } else {
      if (isSave.value) {
        DrawerApi.getData()?.gridApi?.reload();
      }
    }
  },
  async onConfirm() {
    DrawerApi.setState({
      loading: true,
      confirmLoading: true,
    });
    const values = await formApi.getValues();
    if (
      Array.isArray(values.deptIdList) &&
      values.deptIdList.length > 0 && // 判断deptIdList是否为普通数组[1,2,3]，还是对象数组，[{value:xx,label:xxx}]
      values.deptIdList[0].label !== undefined
    ) {
      values.deptIdList = values.deptIdList.map((item: any) => item.value);
    }
    grantDataScope(values)
      .then(() => {
        message.success($t('common.saveSuccess'));
        isSave.value = true;
      })
      .finally(() => {
        DrawerApi.setState({
          loading: false,
          confirmLoading: false,
        });
      });
  },
});
defineExpose(DrawerApi);
</script>
<template>
  <div>
    <Drawer
      class="w-[60%]"
      :title="$t('sys.role.dataPermissionTitle', { name: record?.name })"
    >
      <AuthDataForm />
    </Drawer>
  </div>
</template>
