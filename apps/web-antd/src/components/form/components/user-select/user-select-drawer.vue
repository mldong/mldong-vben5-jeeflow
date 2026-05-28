<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { useAccess } from '@vben/access';
import { useVbenDrawer } from '@vben/common-ui';

import { Button, InputSearch, Table } from 'ant-design-vue';

import { requestClient } from '#/api/request';
import { sysDeptTree } from '#/api/sys/dept';
import { sysUserPage } from '#/api/sys/user';
import { Icon } from '#/components/icon';

import UserSelectTree from './user-select-tree.vue';

interface Props {
  multiple: boolean;
  title: string;
  // 宽度（具体值如 100px, 60%）
  width?: string;
  // CSS 类名
  className?: string;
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

const props = withDefaults(defineProps<Props>(), {
  width: undefined,
  className: '',
  scope: 'all',
  defaultDeptId: undefined,
  defaultParentDeptId: undefined,
  api: undefined,
  params: undefined,
  requestMethod: 'get',
});

const emit = defineEmits<{
  (e: 'confirm', users: any[]): void;
}>();

// 权限判断：超管或page权限
const { hasAccessByCodes } = useAccess();
const hasPagePermission = computed(() => {
  return hasAccessByCodes(['admin', 'sys:user:page']);
});

// 计算抽屉的 class
const drawerClass = computed(() => {
  // 宽度值包装成 Tailwind 类
  const widthClass = props.width ? `w-[${props.width}]` : '';

  // 如果有自定义 class，优先使用
  if (props.className) {
    // 如果 width 也有值，合并
    return widthClass ? `${props.className} ${widthClass}` : props.className;
  }
  // 没有自定义 class，使用默认 width
  return widthClass;
});

// 部门列表和映射
const deptList = ref<any[]>([]);

// 部门扁平化映射（deptId → deptName）
const deptIdMap = computed(() => {
  const map = new Map<string, string>();
  const flatten = (depts: any[]) => {
    for (const dept of depts) {
      map.set(dept.id, dept.name);
      if (dept.children?.length) {
        flatten(dept.children);
      }
    }
  };
  flatten(deptList.value);
  return map;
});

// 部门树加载状态
const isDeptListLoading = ref(false);

// 加载部门列表
const loadDeptList = async () => {
  if (isDeptListLoading.value) return;
  isDeptListLoading.value = true;
  try {
    const res = await sysDeptTree({});
    deptList.value = res || [];
  } finally {
    isDeptListLoading.value = false;
  }
};

// 从部门树中找出指定部门及其所有上级部门的ID列表
const getDeptAndParentIds = (
  deptId: number | string,
  depts: any[],
  parentIds: (number | string)[] = [],
): (number | string)[] | null => {
  for (const dept of depts) {
    if (dept.id === deptId) {
      // 找到目标部门，返回当前部门及其所有上级部门
      return [...parentIds, dept.id];
    }
    if (dept.children?.length) {
      const result = getDeptAndParentIds(deptId, dept.children, [
        ...parentIds,
        dept.id,
      ]);
      if (result) {
        return result;
      }
    }
  }
  return null;
};

// 根据 scope 计算默认选中的部门ID列表
const getDefaultDeptIds = (): (number | string)[] => {
  if (props.scope === 'all') {
    return [];
  }
  // 优先使用 defaultDeptId（编辑模式），其次使用 defaultParentDeptId（新增模式）
  const targetId = props.defaultDeptId || props.defaultParentDeptId;
  if (!targetId) {
    return [];
  }
  // 从部门树中找到目标部门及其所有上级部门
  const deptIds = getDeptAndParentIds(targetId, deptList.value);
  return deptIds || [];
};

// 内部选中状态
const selectedRowKeys = ref<(number | string)[]>([]);
const selectedRows = ref<any[]>([]);

// 部门树选中
const selectedDeptIdList = ref<(number | string)[]>([]);
// 部门搜索
const deptSearchValue = ref('');
// 用户搜索
const userSearchValue = ref('');

// 下拉模式分页状态
const lastPageDataLength = ref<null | number>(null);
const hasReachedEnd = ref(false);

// 分页配置：根据权限返回不同配置
const tablePagination = computed(() => {
  if (hasPagePermission.value) {
    // 抽屉模式：完整分页
    return {
      current: pagination.value.current,
      pageSize: pagination.value.pageSize,
      total: pagination.value.total,
      showSizeChanger: true,
      showTotal: (total: number) => `共 ${total} 条`,
      hideOnSinglePage: false,
    };
  }
  // 下拉模式：简化分页（隐藏每页条数切换和总条数）
  return {
    current: pagination.value.current,
    pageSize: pagination.value.pageSize,
    total: pagination.value.total,
    showSizeChanger: false,
    showTotal: () => '',
    hideOnSinglePage: hasReachedEnd.value,
  };
});

// 用户列表
const userList = ref<any[]>([]);
const loading = ref(false);
const pagination = ref({
  current: 1,
  pageSize: 20,
  total: 0,
});

// 加载用户列表
// 统一的用户列表加载函数（支持自定义 API）
const loadUsers = async () => {
  loading.value = true;
  try {
    const searchParams = {
      keywords: userSearchValue.value || undefined,
      searchKeys: 'userName,realName',
    };

    // 构建部门筛选参数
    const deptFilterParam =
      selectedDeptIdList.value.length > 0
        ? { m_t_IN_deptId: selectedDeptIdList.value }
        : {};

    // 自定义 API 优先
    if (props.api) {
      const requestParams = {
        pageNum: pagination.value.current,
        pageSize: pagination.value.pageSize,
        ...deptFilterParam,
        ...searchParams,
        ...props.params, // 合并自定义静态参数
      };

      const res: any =
        props.requestMethod === 'post'
          ? await requestClient.post(props.api, requestParams)
          : await requestClient.get(props.api, { params: requestParams });

      // 自定义 API 统一按 sysUserPage 规范解析
      if (res) {
        userList.value = res.rows || res || [];
        pagination.value.total = res.recordCount ?? res.length ?? 0;
      }
    } else if (hasPagePermission.value) {
      // 抽屉模式：/sys/user/page + m_t_IN_deptId
      const res = await sysUserPage({
        pageNum: pagination.value.current,
        pageSize: pagination.value.pageSize,
        ...deptFilterParam,
        ...searchParams,
      });
      if (res) {
        userList.value = res.rows || [];
        pagination.value.total = res.recordCount || 0;
      }
    } else {
      // 下拉模式：/sys/user/select + m_IN_deptId + extFieldNames
      const res = await requestClient.post('/sys/user/select', {
        pageNum: pagination.value.current,
        pageSize: pagination.value.pageSize,
        m_IN_deptId:
          selectedDeptIdList.value.length > 0
            ? selectedDeptIdList.value
            : undefined,
        ...searchParams,
        // extFieldNames 只能返回单表数据，不包含关联的 deptName
        extFieldNames: 'userName,deptId',
      });
      if (res) {
        // 转换 label/value/ext 格式为表格数据格式
        // 下拉接口返回: label=realName, value=id, ext=extFieldNames
        userList.value = res.map((item: any) => ({
          id: item.value,
          userName: item.ext?.userName || '',
          realName: item.label,
          deptId: item.ext?.deptId,
          // 通过部门映射获取 deptName
          deptName: deptIdMap.value.get(item.ext?.deptId) || '-',
        }));

        // 下拉模式：使用双空响应法检测末页
        // 1. res.length < pageSize → 最后一页
        // 2. res.length === 0（下一页请求返回空）→ 最后一页
        if (res.length < pagination.value.pageSize || res.length === 0) {
          pagination.value.total =
            (pagination.value.current - 1) * pagination.value.pageSize +
            res.length;
          hasReachedEnd.value = true;
        } else if (res.length === pagination.value.pageSize) {
          // 数据刚好满 pageSize，需要主动预请求下一页确认是否是最后一页
          const nextPageRes = await requestClient.post('/sys/user/select', {
            pageNum: pagination.value.current + 1,
            pageSize: pagination.value.pageSize,
            m_IN_deptId:
              selectedDeptIdList.value.length > 0
                ? selectedDeptIdList.value
                : undefined,
            ...searchParams,
            extFieldNames: 'userName,deptId',
          });
          if (nextPageRes && nextPageRes.length < pagination.value.pageSize) {
            // 下一页返回不满 pageSize，说明当前页就是最后一页
            pagination.value.total =
              pagination.value.current * pagination.value.pageSize +
              (nextPageRes.length || 0);
            hasReachedEnd.value = true;
          } else {
            // 下一页也满 pageSize，说明还有下一页
            pagination.value.total =
              pagination.value.current * pagination.value.pageSize + 1;
            hasReachedEnd.value = false;
          }
        } else {
          // 其他情况（理论上不会走到这里）
          pagination.value.total =
            pagination.value.current * pagination.value.pageSize + res.length;
          hasReachedEnd.value = true;
        }

        lastPageDataLength.value = res.length;
      }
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

// 表格列定义（不设置固定宽度，由内容自适应）
const columns = [
  { title: '用户名', dataIndex: 'userName', key: 'userName' },
  { title: '姓名', dataIndex: 'realName', key: 'realName' },
  { title: '所属部门', dataIndex: 'deptName', key: 'deptName' },
];

// 分页变化
const handleTableChange = (pag: any) => {
  pagination.value.current = pag.current;
  pagination.value.pageSize = pag.pageSize;
  loadUsers();
};

// 用户搜索
const handleUserSearch = () => {
  pagination.value.current = 1;
  loadUsers();
};

// 移除已选
const handleRemoveSelected = (user: any) => {
  selectedRowKeys.value = selectedRowKeys.value.filter((k) => k !== user.id);
  selectedRows.value = selectedRows.value.filter((r) => r.id !== user.id);
};

// 清空所有已选
const handleClearAll = () => {
  selectedRowKeys.value = [];
  selectedRows.value = [];
};

// 创建 Drawer
const [Drawer, drawerApi] = useVbenDrawer({
  async onOpenChange(isOpen) {
    if (isOpen) {
      const data = drawerApi.getData<{ selectedUsers?: any[] }>();
      if (data?.selectedUsers) {
        selectedRows.value = [...data.selectedUsers];
        selectedRowKeys.value = data.selectedUsers.map((u) => u.id);
      }
      // 确保部门树加载完成后再设置默认选中的部门
      if (deptList.value.length === 0) {
        await loadDeptList();
      }
      // 根据 scope 设置默认选中的部门
      const defaultDeptIds = getDefaultDeptIds();
      if (defaultDeptIds.length > 0) {
        selectedDeptIdList.value = defaultDeptIds;
      }
      // 打开时加载用户列表
      loadUsers();
    }
  },
  onConfirm() {
    emit('confirm', selectedRows.value);
    drawerApi.close();
  },
});

// 暴露 API
defineExpose(drawerApi);

// 组件挂载时加载部门列表
onMounted(() => {
  loadDeptList();
});
</script>

<template>
  <Drawer :title="title" :class="drawerClass" :destroy-on-close="true">
    <div class="flex h-full gap-2">
      <!-- 左侧部门树 -->
      <div class="w-[260px] min-w-[260px] border-r pr-2">
        <div class="mb-2">
          <InputSearch
            v-model:value="deptSearchValue"
            placeholder="部门搜索"
            style="width: 100%"
          />
        </div>
        <UserSelectTree
          :value="selectedDeptIdList"
          :search-value="deptSearchValue"
          @check="handleDeptCheck"
        />
      </div>

      <!-- 右侧用户表格 -->
      <div class="flex flex-1 flex-col">
        <!-- 用户搜索 -->
        <div class="mb-2 flex items-center gap-2">
          <InputSearch
            v-model:value="userSearchValue"
            placeholder="搜索用户名/姓名/手机号"
            style="width: 280px"
            allow-clear
            @search="handleUserSearch"
            @press-enter="handleUserSearch"
          />
        </div>

        <!-- 已选用户标签 -->
        <div
          v-if="selectedRows.length > 0"
          class="mb-2 flex flex-wrap items-center gap-1"
        >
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
          <Button type="link" size="small" danger @click="handleClearAll">
            清空
          </Button>
        </div>

        <!-- 用户表格 -->
        <Table
          :data-source="userList"
          :columns="columns"
          :loading="loading"
          :row-key="(record: any) => record.id"
          :pagination="tablePagination"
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
  </Drawer>
</template>
