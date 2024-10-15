<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { message, Tree } from 'ant-design-vue';

import { sysMenuTree } from '#/api/sys/menu';
import { roleMenuIds, saveRoleMenu } from '#/api/sys/rbac';
import { getLeafNodeIds } from '#/util/tool';

const record = ref();
const treeRef = ref();
const treeData = ref([]);
// 勾选的key
const checkedKeys = ref([]);
// 提交的勾选的key,会进行特殊处理，包含半勾状态的父节点halfCheckedKeys
const submitCheckedKeys = ref<any>([]);
// 所有叶子节点key
const leafKeys = ref<any>([]);
/**
 * api请求成功回调
 */
const handleFetchSuccess = () => {
  roleMenuIds({
    roleId: record.value.id,
    // appCode: props.appCode,
  }).then((res: any) => {
    // 设置的勾选节点只能为叶子节点
    checkedKeys.value = res.filter((item: any) => {
      return leafKeys.value.includes(item);
    });
    submitCheckedKeys.value = res;
  });
};
const [Drawer, DrawerApi] = useVbenDrawer({
  onOpenChange(isOpen) {
    record.value = isOpen ? DrawerApi.getData()?.record : {};
    sysMenuTree({}).then((res) => {
      treeData.value = res;
      leafKeys.value = getLeafNodeIds(res);
      handleFetchSuccess();
    });
  },
  onConfirm() {
    const roleMenus = submitCheckedKeys.value.map((item: any) => {
      return {
        roleId: record.value.id,
        menuId: item,
      };
    });
    if (roleMenus.length === 0) {
      roleMenus.push({
        roleId: record.value.id,
      });
    }
    DrawerApi.setState({
      loading: true,
      confirmLoading: true,
    });
    saveRoleMenu(roleMenus)
      .then(() => {
        message.success('保存成功');
      })
      .finally(() => {
        DrawerApi.setState({
          loading: false,
          confirmLoading: false,
        });
      });
  },
});
/**
 * 点击复选框触发处理
 * @param mCheckedKeys
 */
const handleCheck = (mCheckedKeys: any, e: any) => {
  checkedKeys.value = mCheckedKeys;
  // 提交的时候需要将半选的父节点也提交上
  submitCheckedKeys.value = [...mCheckedKeys, ...e.halfCheckedKeys];
};
defineExpose(DrawerApi);
</script>
<template>
  <div>
    <Drawer class="w-[60%]" title="授权菜单">
      <Tree
        ref="treeRef"
        v-model:checked-keys="checkedKeys"
        :field-names="{
          title: 'name',
          key: 'id',
        }"
        :tree-data="treeData"
        checkable
        @check="handleCheck"
      />
    </Drawer>
  </div>
</template>
