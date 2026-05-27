<script setup lang="ts">
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { InputSearch, Table } from 'ant-design-vue';

import { sysUserPage } from '#/api/sys/user';
import { Icon } from '#/components/icon';

import UserSelectTree from './user-select-tree.vue';

interface Props {
  multiple: boolean;
  title: string;
  width: string;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  (e: 'confirm', users: any[]): void;
}>();

// 内部选中状态
const selectedRowKeys = ref<(number | string)[]>([]);
const selectedRows = ref<any[]>([]);

// 部门树选中
const selectedDeptIdList = ref<(number | string)[]>([]);

// 用户列表
const userList = ref<any[]>([]);
const loading = ref(false);
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0,
});

// 加载用户列表
const loadUsers = async () => {
  loading.value = true;
  try {
    const res = await sysUserPage({
      pageNum: pagination.value.current,
      pageSize: pagination.value.pageSize,
      m_IN_deptId:
        selectedDeptIdList.value.length > 0
          ? selectedDeptIdList.value
          : undefined,
    });
    if (res) {
      userList.value = res.rows || [];
      pagination.value.total = res.recordCount || 0;
    }
  } finally {
    loading.value = false;
  }
};

// 部门树选择变化
const handleDeptCheck = (deptIds: (number | string)[]) => {
  selectedDeptIdList.value = deptIds;
  pagination.value.current = 1;
  loadUsers();
};

// 表格选中变化
const handleTableSelectChange = (keys: any[], rows: any[]) => {
  if (props.multiple) {
    // 多选模式：累加选择
    const newKeys = [...new Set([...keys, ...selectedRowKeys.value])];
    const newRows = [
      ...new Map(
        [...selectedRows.value, ...rows].map((v) => [v.id, v]),
      ).values(),
    ];
    selectedRowKeys.value = newKeys;
    selectedRows.value = newRows;
  } else {
    // 单选模式：只保留最后一个
    if (keys.length > 0) {
      const lastKey = keys[keys.length - 1];
      const lastRow = rows.find((r) => r.id === lastKey);
      selectedRowKeys.value = [lastKey];
      selectedRows.value = lastRow ? [lastRow] : [];
    } else {
      selectedRowKeys.value = [];
      selectedRows.value = [];
    }
  }
};

// 表格列定义
const columns = [
  { title: '用户名', dataIndex: 'userName', key: 'userName', width: 100 },
  { title: '姓名', dataIndex: 'realName', key: 'realName', width: 100 },
  { title: '所属部门', dataIndex: 'deptName', key: 'deptName', width: 120 },
];

// 分页变化
const handleTableChange = (pag: any) => {
  pagination.value.current = pag.current;
  pagination.value.pageSize = pag.pageSize;
  loadUsers();
};

// 移除已选
const handleRemoveSelected = (user: any) => {
  selectedRowKeys.value = selectedRowKeys.value.filter((k) => k !== user.id);
  selectedRows.value = selectedRows.value.filter((r) => r.id !== user.id);
};

// 创建 Modal
const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    if (isOpen) {
      const data = modalApi.getData<{ selectedUsers?: any[] }>();
      if (data?.selectedUsers) {
        selectedRows.value = [...data.selectedUsers];
        selectedRowKeys.value = data.selectedUsers.map((u) => u.id);
      }
      // 打开时加载用户列表
      loadUsers();
    }
  },
  onConfirm() {
    emit('confirm', selectedRows.value);
    modalApi.close();
  },
});

// 暴露 API
defineExpose(modalApi);
</script>

<template>
  <Modal :title="title" class="w-[600px]" :destroy-on-close="true">
    <div class="flex gap-2" :style="{ height: '400px' }">
      <!-- 左侧部门树 -->
      <div class="w-[180px] overflow-auto border-r pr-2">
        <div class="mb-2">
          <InputSearch placeholder="部门搜索" style="width: 100%" />
        </div>
        <UserSelectTree :value="selectedDeptIdList" @check="handleDeptCheck" />
      </div>

      <!-- 右侧用户表格 -->
      <div class="flex flex-1 flex-col overflow-hidden">
        <!-- 已选用户标签 -->
        <div v-if="selectedRows.length > 0" class="mb-2 flex flex-wrap gap-1">
          <span class="mr-1 text-sm text-gray-500">已选:</span>
          <span
            v-for="user in selectedRows"
            :key="user.id"
            class="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600"
          >
            {{ user.realName || user.nickName }}
            <Icon
              icon="ant-design:close-outlined"
              class="cursor-pointer hover:text-red-500"
              @click="handleRemoveSelected(user)"
            />
          </span>
        </div>

        <!-- 用户表格 -->
        <Table
          :data-source="userList"
          :columns="columns"
          :loading="loading"
          :row-key="(record: any) => record.id"
          :pagination="{
            current: pagination.current,
            pageSize: pagination.pageSize,
            total: pagination.total,
            showSizeChanger: true,
            showTotal: (total: number) => `共 ${total} 条`,
          }"
          :row-selection="
            multiple
              ? {
                  selectedRowKeys,
                  onChange: handleTableSelectChange,
                }
              : {
                  type: 'radio',
                  selectedRowKeys,
                  onChange: handleTableSelectChange,
                }
          "
          size="small"
          :scroll="{ y: 280 }"
          @change="handleTableChange"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'userName'">
              {{ record.userName }}
            </template>
            <template v-else-if="column.key === 'realName'">
              {{ record.realName }}
            </template>
            <template v-else-if="column.key === 'deptName'">
              {{ record.deptName || '-' }}
            </template>
          </template>
        </Table>
      </div>
    </div>
  </Modal>
</template>
