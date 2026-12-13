import type {
  JeeflowDeptRow,
  JeeflowPageUsersQuery,
  JeeflowUiProviderConfig,
  JeeflowUserPage,
  JeeflowUserRow,
} from '@mldong/jeeflow-ui';

import { useAccessStore, useUserStore } from '@vben/stores';

import { devSchemaGetByTableName } from '#/api/dev/schema';
import { sysDeptTree } from '#/api/sys/dept';
import { getByDictType } from '#/api/sys/dict';
import { uploadFile } from '#/api/sys/file-info';
import { sysUserPage, sysUserSelect } from '#/api/sys/user';
import VbenSchemaForm from '#/jeeflow/VbenSchemaForm.vue';

function toUserRow(row: Record<string, any>): JeeflowUserRow {
  return {
    ...row,
    userId: String(row.userId ?? row.id ?? ''),
    realName: String(row.realName ?? row.userName ?? ''),
  };
}

function toCamelCase(value: unknown): string {
  return String(value ?? '').replaceAll(/_([a-z])/g, (_, c: string) =>
    c.toUpperCase(),
  );
}

async function pageUsers(
  query: JeeflowPageUsersQuery,
): Promise<JeeflowUserPage> {
  const data = await sysUserPage({
    pageNum: query.pageNum ?? 1,
    pageSize: query.pageSize ?? 10,
    ...(query.keyword ? { m_LIKE_realName: query.keyword } : {}),
    ...(query.deptIds?.length ? { m_t_IN_deptId: query.deptIds } : {}),
  });
  return {
    rows: (data?.rows ?? []).map((row: Record<string, any>) => toUserRow(row)),
    recordCount: data?.recordCount ?? 0,
    pageNum: query.pageNum,
    pageSize: query.pageSize,
  };
}

export const jeeflowConfig: JeeflowUiProviderConfig = {
  baseUrl: import.meta.env.VITE_GLOB_API_URL || '/api',
  getOperator: () => {
    const user = useUserStore().userInfo as any;
    return String(user?.id ?? user?.ext?.userId ?? user?.userName ?? '');
  },
  getToken: () => useAccessStore().accessToken ?? null,
  hasPermission: (codes) => {
    const owned = useAccessStore().accessCodes ?? [];
    return codes.some((code) => owned.includes(code));
  },
  permissionMode: 'open',
  schemaForm: {
    component: VbenSchemaForm,
  },
  adapters: {
    listUsers: async (keyword) => {
      const page = await pageUsers({ keyword, pageNum: 1, pageSize: 20 });
      return page.rows;
    },
    listDepts: async () => (await sysDeptTree({})) as JeeflowDeptRow[],
    pageUsers,
    getUsersByIds: async (ids) => {
      if (ids.length === 0) return [];
      // 不能走 /sys/user/page：page 的 SQL join 了 dept/post，通用条件 m_IN_id
      // 拼出裸 id IN，三张表同名致 ambiguous（Java 栈 500）。
      const rows = await sysUserSelect({
        pageNum: 1,
        pageSize: ids.length,
        m_IN_id: ids,
      });
      return (rows ?? []).map((row: Record<string, any>) => ({
        userId: String(row.value ?? row.id ?? ''),
        realName: String(row.label ?? row.realName ?? ''),
      }));
    },
    getSchema: async (tableName) => {
      const res = await devSchemaGetByTableName({ tableName }, 'body');
      if (res?.code !== 0 || !Array.isArray(res?.data?.columns)) return null;
      const columns = res.data.columns
        .filter((col: Record<string, any>) => col.ext?.viewHide !== 1)
        .map((col: Record<string, any>) => ({
          ...col,
          fieldName: String(col.fieldCamelName || toCamelCase(col.fieldName)),
          remark: String(col.remark ?? col.fieldName ?? ''),
          component: String(col.component || 'Input'),
          ext: col.ext ?? {},
        }))
        .filter((col: Record<string, any>) => col.fieldName);
      return columns.length > 0
        ? { layout: res.data.ext?.layout, columns }
        : null;
    },
    getDict: async (code) => {
      const rows = await getByDictType({ dictType: code });
      return (rows ?? []).map((row: Record<string, any>) => ({
        ...row,
        value: String(row.value ?? row.dictValue ?? row.dictKey ?? ''),
        label: String(row.label ?? row.dictLabel ?? row.dictValue ?? ''),
      }));
    },
    upload: async (file) => {
      const data = await uploadFile({ file });
      return String(
        data?.fullUrl ?? data?.url ?? data?.fileUrl ?? data?.path ?? '',
      );
    },
  },
};
