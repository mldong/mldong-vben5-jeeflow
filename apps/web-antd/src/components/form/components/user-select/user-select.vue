<script setup lang="ts">
import type { UserScopeInput } from './user-scope';

import { computed, ref, watch } from 'vue';

import { Select } from 'ant-design-vue';

import { requestClient } from '#/api/request';
import { $t } from '#/locales';

import UserSelectDrawer from './user-select-drawer.vue';
import UserSelectModal from './user-select-modal.vue';

const props = withDefaults(defineProps<Props>(), {
  width: '60%',
  openType: 'drawer',
  className: '',
  multiple: false,
  title: () => $t('component.userSelect.title'),
  placeholder: () => $t('component.userSelect.pleaseSelect'),
  value: undefined,
  api: undefined,
  params: undefined,
  requestMethod: 'get',
  valueField: 'id',
  valueMode: 'id',
  labelField: 'realName',
  showDeptTree: true,
  columns: undefined,
  deptField: 'm_t_IN_deptId',
  searchKeys: 'userName,realName',
  scope: undefined,
  currentDeptId: undefined,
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
  // 自定义用户列表接口（后端需按 sysUserPage 规范返回）
  api?: string;
  // 自定义接口的静态参数
  params?: Record<string, any>;
  // 自定义接口的请求方法，默认 get
  requestMethod?: 'get' | 'post';
  // 值字段（默认 id；候选接口返回 userId 时传 userId）
  valueField?: string;
  // 值语义：id=值始终是用户ID（valueField 只是候选行里的字段名，如 userId）；field=值取自 valueField 对应字段（如 userName）
  valueMode?: 'field' | 'id';
  // 显示字段（默认 realName，用于回显/已选标签）
  labelField?: string;
  // 是否显示左侧部门树（默认 true；候选接口无部门数据可关）
  showDeptTree?: boolean;
  // 表格列（默认 用户名/姓名/所属部门）
  columns?: Array<{ dataIndex?: string; key?: string; title?: string }>;
  // 部门过滤参数名（默认 m_t_IN_deptId）
  deptField?: string;
  // 搜索字段（逗号分隔，默认 userName,realName）
  searchKeys?: string;
  // 人员范围；缺省为全部
  scope?: UserScopeInput;
  // 当前登录用户部门，运行时范围使用
  currentDeptId?: string;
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
  const valueField = props.valueField;
  const byField = props.valueMode === 'field';

  try {
    const extFieldNames = ['userName', 'deptId', 'mobilePhone'];
    if (byField && !extFieldNames.includes(valueField)) {
      extFieldNames.push(valueField);
    }
    const res = await requestClient.post('/sys/user/select', {
      pageNum: 1,
      pageSize: idList.length,
      [`m_IN_${byField ? valueField : 'id'}`]: idList,
      extFieldNames: extFieldNames.join(','),
    });
    if (res) {
      // 转换 select 接口格式为通用格式（值挂到 valueField 键上）
      selectedUsers.value = res.map((item: any) => ({
        [valueField]: byField
          ? (item.ext?.[valueField] ?? item.value)
          : item.value,
        userName: item.ext?.userName || '',
        realName: item.label,
        nickName: item.label,
        deptId: item.ext?.deptId,
        mobilePhone: item.ext?.mobilePhone,
      }));
      // 如果返回的用户数量少于请求的数量，说明有些用户不存在
      if (res.length < idList.length) {
        if (byField) {
          // 字段语义（如 userName）：查不到的项保留原值，不覆盖已配置值
          const existed = new Set(
            selectedUsers.value.map((item: any) => String(item[valueField])),
          );
          const missing = idList.filter(
            (val: any) => !existed.has(String(val)),
          );
          if (missing.length > 0) {
            selectedUsers.value = [
              ...selectedUsers.value,
              ...missing.map((val: any) => ({
                [valueField]: val,
                userName: valueField === 'userName' ? val : '',
                realName: String(val),
                nickName: String(val),
              })),
            ];
          }
        } else {
          const existIds = res.map((item: any) => item.value);
          currentValue.value = props.multiple ? existIds : undefined;
        }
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
    currentValue.value = users.map((u) => u[props.valueField]);
  } else {
    currentValue.value =
      users.length > 0 ? users[0][props.valueField] : undefined;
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
        :key="user[valueField]"
        :value="user[valueField]"
      >
        {{ user[labelField] || user.realName || user.nickName }}
      </ASelectOption>
    </ASelect>

    <!-- 多选模式 -->
    <ASelect
      v-else
      :value="selectedUsers.map((u) => u[valueField])"
      :placeholder="placeholder"
      mode="multiple"
      :open="false"
      class="pointer-events-none w-full"
    >
      <ASelectOption
        v-for="user in selectedUsers"
        :key="user[valueField]"
        :value="user[valueField]"
      >
        {{ user[labelField] || user.realName || user.nickName }}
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
      :api="api"
      :params="params"
      :request-method="requestMethod"
      :value-field="valueField"
      :label-field="labelField"
      :show-dept-tree="showDeptTree"
      :columns="columns"
      :dept-field="deptField"
      :search-keys="searchKeys"
      :scope="scope"
      :current-dept-id="currentDeptId"
      @confirm="handleConfirm"
    />

    <UserSelectModal
      v-if="openType === 'modal'"
      ref="modalRef"
      :multiple="multiple"
      :title="title"
      :width="width"
      :class-name="className"
      :api="api"
      :params="params"
      :request-method="requestMethod"
      :value-field="valueField"
      :label-field="labelField"
      :show-dept-tree="showDeptTree"
      :columns="columns"
      :dept-field="deptField"
      :search-keys="searchKeys"
      :scope="scope"
      :current-dept-id="currentDeptId"
      @confirm="handleConfirm"
    />
  </div>
</template>

<style scoped></style>
