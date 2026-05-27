<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { Select } from 'ant-design-vue';

import { sysUserPage } from '#/api/sys/user';

import UserSelectDrawer from './user-select-drawer.vue';
import UserSelectModal from './user-select-modal.vue';

const props = withDefaults(defineProps<Props>(), {
  openType: 'drawer',
  width: '600px',
  multiple: false,
  title: '选择用户',
  placeholder: '请选择',
  value: undefined,
});
const emit = defineEmits<{
  (e: 'update:value', value: any): void;
}>();
const ASelect = Select;
const ASelectOption = Select.Option;

interface Props {
  // 打开方式
  openType?: 'drawer' | 'modal';
  // 宽度
  width?: string;
  // 是否多选
  multiple?: boolean;
  // 标题
  title?: string;
  // 占位文本
  placeholder?: string;
  // 当前值（v-model）
  value?: any;
}

// 抽屉/弹窗实例
const drawerRef = ref();
const modalRef = ref();

// 已选用户列表
const selectedUsers = ref<any[]>([]);

// 根据 multiple 决定值的格式
const currentValue = computed({
  get: () => props.value,
  set: (val) => {
    emit('update:value', val);
  },
});

// 加载用户详情用于回显（使用分页接口 m_t_IN_id 一次查询）
const loadUserDetails = async (ids: string | string[]) => {
  if (!ids || (Array.isArray(ids) && ids.length === 0)) {
    selectedUsers.value = [];
    return;
  }
  const idList = Array.isArray(ids) ? ids : [ids];

  try {
    const res = await sysUserPage({
      pageNum: 1,
      pageSize: idList.length,
      m_t_IN_id: idList,
    });
    if (res?.rows) {
      selectedUsers.value = res.rows;
      // 如果返回的用户数量少于请求的数量，说明有些用户不存在
      if (res.rows.length < idList.length) {
        // 找出存在的用户ID
        const existIds = res.rows.map((u: any) => u.id);
        // 从值中移除不存在的用户
        currentValue.value = props.multiple ? existIds : undefined;
      }
    } else {
      selectedUsers.value = [];
    }
  } catch {
    // 接口调用失败
    selectedUsers.value = [];
  }
};

// 监听 value 变化，加载用户详情
watch(
  () => props.value,
  (val) => {
    loadUserDetails(val);
  },
  { immediate: true },
);

// 打开抽屉/弹窗
const handleOpen = () => {
  if (props.openType === 'drawer') {
    drawerRef.value?.setData({ selectedUsers: selectedUsers.value });
    drawerRef.value?.open();
  } else {
    modalRef.value?.setData({ selectedUsers: selectedUsers.value });
    modalRef.value?.open();
  }
};

// 确认选择
const handleConfirm = (users: any[]) => {
  selectedUsers.value = users;
  if (props.multiple) {
    currentValue.value = users.map((u) => u.id);
  } else {
    currentValue.value = users.length > 0 ? users[0].id : undefined;
  }
};

// 清除选择
const handleClear = () => {
  selectedUsers.value = [];
  currentValue.value = props.multiple ? [] : undefined;
};
</script>

<template>
  <div class="w-full">
    <!-- 单选模式 -->
    <ASelect
      v-if="!multiple"
      :value="currentValue"
      :placeholder="placeholder"
      disabled
      class="w-full"
      @click="handleOpen"
    >
      <ASelectOption
        v-for="user in selectedUsers"
        :key="user.id"
        :value="user.id"
      >
        {{ user.realName || user.nickName }}
      </ASelectOption>
    </ASelect>

    <!-- 多选模式 -->
    <ASelect
      v-else
      :value="selectedUsers.map((u) => u.id)"
      :placeholder="placeholder"
      mode="multiple"
      :show-arrow="true"
      disabled
      class="w-full"
      @click="handleOpen"
      @clear="handleClear"
    >
      <ASelectOption
        v-for="user in selectedUsers"
        :key="user.id"
        :value="user.id"
      >
        {{ user.realName || user.nickName }}
      </ASelectOption>
    </ASelect>

    <!-- 抽屉模式 -->
    <UserSelectDrawer
      v-if="openType === 'drawer'"
      ref="drawerRef"
      :multiple="multiple"
      :title="title"
      :width="width"
      @confirm="handleConfirm"
    />

    <!-- 弹窗模式 -->
    <UserSelectModal
      v-if="openType === 'modal'"
      ref="modalRef"
      :multiple="multiple"
      :title="title"
      :width="width"
      @confirm="handleConfirm"
    />
  </div>
</template>

<style scoped></style>
