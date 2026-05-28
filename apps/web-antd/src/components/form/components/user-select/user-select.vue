<script setup lang="ts">
import { computed, ref, watch } from 'vue';

import { Select } from 'ant-design-vue';

import { requestClient } from '#/api/request';

import UserSelectDrawer from './user-select-drawer.vue';
import UserSelectModal from './user-select-modal.vue';

const props = withDefaults(defineProps<Props>(), {
  width: '60%',
  openType: 'drawer',
  className: '',
  multiple: false,
  title: '选择用户',
  placeholder: '请选择',
  value: undefined,
  scope: 'all',
  defaultDeptId: undefined,
  defaultParentDeptId: undefined,
  api: undefined,
  params: undefined,
  requestMethod: 'get',
});
const emit = defineEmits<{
  (e: 'update:value', value: any): void;
}>();

const ASelect = Select;
const ASelectOption = Select.Option;

interface Props {
  // 打开方式
  openType?: 'drawer' | 'modal';
  // 宽度（具体值如 100px, 60%）
  width?: string;
  // CSS 类名
  className?: string;
  // 是否多选
  multiple?: boolean;
  // 标题
  title?: string;
  // 占位文本
  placeholder?: string;
  // 当前值（v-model）
  value?: any;
  // 用户范围模式：all=所有用户，current=当前部门，currentAndParent=当前及上级部门
  scope?: 'all' | 'current' | 'currentAndParent';
  // 默认选中的部门ID（编辑时使用）
  defaultDeptId?: number | string;
  // 父部门ID（新增时使用）
  defaultParentDeptId?: number | string;
  // 自定义用户列表接口（后端需按 sysUserPage 规范返回）
  api?: string;
  // 自定义接口的静态参数
  params?: Record<string, any>;
  // 自定义接口的请求方法，默认 get
  requestMethod?: 'get' | 'post';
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

// 加载用户详情用于回显（使用 select 接口）
const loadUserDetails = async (ids: string | string[]) => {
  if (!ids || (Array.isArray(ids) && ids.length === 0)) {
    selectedUsers.value = [];
    return;
  }
  const idList = Array.isArray(ids) ? ids : [ids];

  try {
    const res = await requestClient.post('/sys/user/select', {
      pageNum: 1,
      pageSize: idList.length,
      m_IN_id: idList,
      extFieldNames: 'userName,deptId,mobilePhone',
    });
    if (res) {
      // 转换 select 接口格式为通用格式
      selectedUsers.value = res.map((item: any) => ({
        id: item.value,
        userName: item.ext?.userName || '',
        realName: item.label,
        nickName: item.label,
        deptId: item.ext?.deptId,
        mobilePhone: item.ext?.mobilePhone,
      }));
      // 如果返回的用户数量少于请求的数量，说明有些用户不存在
      if (res.length < idList.length) {
        const existIds = res.map((item: any) => item.value);
        currentValue.value = props.multiple ? existIds : undefined;
      }
    } else {
      selectedUsers.value = [];
    }
  } catch {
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
  if (props.openType === 'modal') {
    modalRef.value?.setData({ selectedUsers: selectedUsers.value });
    modalRef.value?.open();
  } else {
    drawerRef.value?.setData({ selectedUsers: selectedUsers.value });
    drawerRef.value?.open();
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
</script>

<template>
  <div class="w-full cursor-pointer" @click="handleOpen">
    <!-- 单选模式 -->
    <ASelect
      v-if="!multiple"
      :value="currentValue"
      :placeholder="placeholder"
      :open="false"
      class="pointer-events-none w-full"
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
      :open="false"
      class="pointer-events-none w-full"
    >
      <ASelectOption
        v-for="user in selectedUsers"
        :key="user.id"
        :value="user.id"
      >
        {{ user.realName || user.nickName }}
      </ASelectOption>
    </ASelect>

    <!-- 抽屉/弹窗模式 -->
    <UserSelectDrawer
      v-if="openType === 'drawer'"
      ref="drawerRef"
      :multiple="multiple"
      :title="title"
      :width="width"
      :class-name="className"
      :scope="scope"
      :default-dept-id="defaultDeptId"
      :default-parent-dept-id="defaultParentDeptId"
      :api="api"
      :params="params"
      :request-method="requestMethod"
      @confirm="handleConfirm"
    />

    <UserSelectModal
      v-if="openType === 'modal'"
      ref="modalRef"
      :multiple="multiple"
      :title="title"
      :width="width"
      :class-name="className"
      :scope="scope"
      :default-dept-id="defaultDeptId"
      :default-parent-dept-id="defaultParentDeptId"
      :api="api"
      :params="params"
      :request-method="requestMethod"
      @confirm="handleConfirm"
    />
  </div>
</template>

<style scoped></style>
