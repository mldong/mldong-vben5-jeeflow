<script setup lang="ts">
import type { UserScopeInput } from './user-scope';

import { computed, onMounted, ref, watch } from 'vue';

import { useAccess } from '@vben/access';
import { useVbenModal } from '@vben/common-ui';

import { Alert, Button, InputSearch, Table } from 'ant-design-vue';

import { requestClient } from '#/api/request';
import { sysDeptTree } from '#/api/sys/dept';
import { sysUserPage } from '#/api/sys/user';
import { Icon } from '#/components/icon';
import { $t } from '#/locales';

import {
  isUserInScope,
  normalizeUserScope,
  resolveUserScope,
} from './user-scope';
import UserSelectTree from './user-select-tree.vue';

interface Props {
  multiple: boolean;
  title: string;
  // 宽度（具体值如 100px, 60%）
  width?: string;
  // CSS 类名
  className?: string;
  // 自定义用户列表接口（后端需按 sysUserPage 规范返回）
  api?: string;
  // 自定义接口的静态参数
  params?: Record<string, any>;
  // 自定义接口的请求方法，默认 get
  requestMethod?: 'get' | 'post';
  // 值字段（默认 id；候选接口返回 userId 时传 userId）
  valueField?: string;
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
  scope?: UserScopeInput;
  currentDeptId?: string;
}

const props = withDefaults(defineProps<Props>(), {
  width: undefined,
  className: '',
  api: undefined,
  params: undefined,
  requestMethod: 'get',
  valueField: 'id',
  labelField: 'realName',
  showDeptTree: true,
  columns: undefined,
  deptField: 'm_t_IN_deptId',
  searchKeys: 'userName,realName',
  scope: undefined,
  currentDeptId: undefined,
});

const emit = defineEmits<{
  (e: 'confirm', users: any[]): void;
}>();

// 权限判断：超管或page权限
const { hasAccessByCodes } = useAccess();
const hasPagePermission = computed(() => {
  return hasAccessByCodes(['admin', 'sys:user:page']);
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

// 内部选中状态
const selectedRowKeys = ref<(number | string)[]>([]);
const selectedRows = ref<any[]>([]);

// 全部范围下的临时部门筛选；其它范围由节点配置锁定
const manualDeptIdList = ref<(number | string)[]>([]);
const scopeType = computed(() => normalizeUserScope(props.scope).type || 'ALL');
const resolvedScope = computed(() =>
  resolveUserScope(props.scope, props.currentDeptId, deptList.value),
);
const selectedDeptIdList = computed(() =>
  scopeType.value === 'ALL'
    ? manualDeptIdList.value
    : resolvedScope.value.deptIds,
);
const showDeptTree = computed(
  () => props.showDeptTree && scopeType.value !== 'SPECIFIED_USER',
);
const treeDisabled = computed(() => scopeType.value !== 'ALL');
const scopeEmpty = computed(
  () =>
    resolvedScope.value.restricted &&
    resolvedScope.value.deptIds.length === 0 &&
    resolvedScope.value.userIds.length === 0,
);
const loadError = ref('');
const opened = ref(false);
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
      showTotal: (total: number) => $t('component.userSelect.total', { total }),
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
  loadError.value = '';
  try {
    if (scopeEmpty.value) {
      userList.value = [];
      pagination.value.total = 0;
      return;
    }
    const searchParams = {
      keywords: userSearchValue.value || undefined,
      searchKeys: props.searchKeys,
    };

    // 构建部门筛选参数
    const deptFilterParam =
      selectedDeptIdList.value.length > 0
        ? { [props.deptField]: selectedDeptIdList.value }
        : {};
    const userFilterParam =
      resolvedScope.value.userIds.length > 0
        ? { m_IN_id: resolvedScope.value.userIds }
        : {};

    // 自定义 API 优先
    if (props.api) {
      const requestParams = {
        pageNum: pagination.value.current,
        pageSize: pagination.value.pageSize,
        ...props.params, // 合并自定义静态参数
        ...deptFilterParam,
        ...userFilterParam,
        ...searchParams,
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
        ...userFilterParam,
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
        m_IN_id:
          resolvedScope.value.userIds.length > 0
            ? resolvedScope.value.userIds
            : undefined,
        ...searchParams,
        // extFieldNames 只能返回单表数据，不包含关联的 deptName
        extFieldNames: 'userName,deptId',
      });
      if (res) {
        // 转换 label/value/ext 格式为表格数据格式
        // deptName 需要通过 deptId 映射获取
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
            m_IN_id:
              resolvedScope.value.userIds.length > 0
                ? resolvedScope.value.userIds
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
  } catch {
    userList.value = [];
    pagination.value.total = 0;
    loadError.value = $t('component.userSelect.loadFailed');
  } finally {
    loading.value = false;
  }
};

watch(
  () => resolvedScope.value.deptIds.join(','),
  () => {
    if (!opened.value) return;
    pagination.value.current = 1;
    loadUsers();
  },
);

// 部门树选择变化
const handleDeptCheck = (deptIds: (number | string)[]) => {
  if (scopeType.value !== 'ALL') return;
  manualDeptIdList.value = deptIds;
  pagination.value.current = 1;
  loadUsers();
};

// 表格选中变化
const handleTableSelectChange = (keys: any[], rows: any[]) => {
  const keyOf = (row: any) => row[props.valueField];
  if (props.multiple) {
    // 以当前页为增删边界：本页取消勾选的要移除，跨页已选保留
    const pageKeys = new Set(userList.value.map((row) => keyOf(row)));
    const keptKeys = selectedRowKeys.value.filter((k) => !pageKeys.has(k));
    const keptRows = selectedRows.value.filter((r) => !pageKeys.has(keyOf(r)));
    selectedRowKeys.value = [...new Set([...keptKeys, ...keys])];
    selectedRows.value = [
      ...new Map(
        [...keptRows, ...rows.filter(Boolean)].map((v) => [keyOf(v), v]),
      ).values(),
    ];
  } else {
    // 单选模式：只保留最后一个
    if (keys.length > 0) {
      const lastKey = keys[keys.length - 1];
      const lastRow = rows.find((r) => keyOf(r) === lastKey);
      selectedRowKeys.value = [lastKey];
      selectedRows.value = lastRow ? [lastRow] : [];
    } else {
      selectedRowKeys.value = [];
      selectedRows.value = [];
    }
  }
};

// 点整行即可勾选/取消，不必瞄准行首的小方框
const handleRowClick = (record: any) => {
  const key = record[props.valueField];
  if (!props.multiple) {
    handleTableSelectChange([key], [record]);
    return;
  }
  const pageRows = userList.value.filter((row) =>
    selectedRowKeys.value.includes(row[props.valueField]),
  );
  const rows = pageRows.some((row) => row[props.valueField] === key)
    ? pageRows.filter((row) => row[props.valueField] !== key)
    : [...pageRows, record];
  handleTableSelectChange(
    rows.map((row) => row[props.valueField]),
    rows,
  );
};
const customRow = (record: any) => ({
  onClick: () => handleRowClick(record),
  style: { cursor: 'pointer' },
});

// 表格列定义（默认 用户名/姓名/所属部门，可自定义——候选场景只传姓名列）
const columns = computed(() => {
  if (props.columns && props.columns.length > 0) {
    return props.columns;
  }
  return [
    { title: $t('sys.user.userName'), dataIndex: 'userName', key: 'userName' },
    { title: $t('sys.user.realName'), dataIndex: 'realName', key: 'realName' },
    { title: $t('sys.user.deptName'), dataIndex: 'deptName', key: 'deptName' },
  ];
});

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
  selectedRowKeys.value = selectedRowKeys.value.filter(
    (k) => k !== user[props.valueField],
  );
  selectedRows.value = selectedRows.value.filter(
    (r) => r[props.valueField] !== user[props.valueField],
  );
};

// 清空所有已选
const handleClearAll = () => {
  selectedRowKeys.value = [];
  selectedRows.value = [];
};

const filterSelectedUsers = (users: any[]) =>
  users.filter((user) =>
    isUserInScope(user, resolvedScope.value, props.valueField),
  );

// 创建 Modal
const [Modal, modalApi] = useVbenModal({
  async onOpenChange(isOpen) {
    opened.value = isOpen;
    if (isOpen) {
      const data = modalApi.getData<{ selectedUsers?: any[] }>();
      if (data?.selectedUsers) {
        selectedRows.value = filterSelectedUsers([...data.selectedUsers]);
        selectedRowKeys.value = selectedRows.value.map(
          (u) => u[props.valueField],
        );
      }
      // 打开时加载用户列表
      loadUsers();
    }
  },
  onConfirm() {
    emit('confirm', filterSelectedUsers(selectedRows.value));
    modalApi.close();
  },
});

// 计算容器的 class
const containerClass = computed(() => {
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

// 暴露 API
defineExpose(modalApi);

// 组件挂载时加载部门列表
onMounted(() => {
  loadDeptList();
});
</script>

<template>
  <Modal :title="title" :class="containerClass" :destroy-on-close="true">
    <div class="flex h-full gap-2">
      <!-- 左侧部门树（候选接口无部门数据时可关） -->
      <div v-if="showDeptTree" class="w-[260px] min-w-[260px] border-r pr-2">
        <div class="mb-2">
          <InputSearch
            v-model:value="deptSearchValue"
            :placeholder="$t('component.userSelect.deptSearch')"
            style="width: 100%"
          />
        </div>
        <UserSelectTree
          :value="selectedDeptIdList"
          :search-value="deptSearchValue"
          :dept-data="deptList"
          :load-remote="false"
          :disabled="treeDisabled"
          @check="handleDeptCheck"
        />
      </div>

      <!-- 右侧用户表格 -->
      <div class="flex flex-1 flex-col">
        <!-- 用户搜索 -->
        <div class="mb-2 flex items-center gap-2">
          <InputSearch
            v-model:value="userSearchValue"
            :placeholder="$t('component.userSelect.userSearch')"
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
          <span class="mr-1 text-sm text-gray-500">
            {{ $t('component.userSelect.selected') }}
          </span>
          <span
            v-for="user in selectedRows"
            :key="user[valueField]"
            class="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600"
          >
            {{ user[labelField] || user.realName || user.nickName }}
            <Icon
              icon="ant-design:close-outlined"
              class="cursor-pointer hover:text-red-500"
              @click="handleRemoveSelected(user)"
            />
          </span>
          <Button type="link" size="small" danger @click="handleClearAll">
            {{ $t('component.userSelect.clear') }}
          </Button>
        </div>

        <Alert
          v-if="resolvedScope.missingCurrentDept"
          type="warning"
          show-icon
          class="mb-2"
          :message="$t('component.userSelect.missingCurrentDept')"
        />
        <Alert
          v-else-if="scopeEmpty"
          type="info"
          show-icon
          class="mb-2"
          :message="$t('component.userSelect.emptyScope')"
        />
        <Alert
          v-else-if="loadError"
          type="error"
          show-icon
          class="mb-2"
          :message="loadError"
        />

        <!-- 用户表格 -->
        <Table
          :data-source="userList"
          :columns="columns"
          :loading="loading"
          :row-key="(record: any) => record[valueField]"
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
          :custom-row="customRow"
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
  </Modal>
</template>
