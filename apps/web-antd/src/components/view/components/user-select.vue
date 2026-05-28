<script setup lang="ts">
import { ref, watch } from 'vue';

import { Tag } from 'ant-design-vue';

import { requestClient } from '#/api/request';

interface Props {
  // 值：单选为用户ID，多选为用户ID数组
  value?: any;
  // 分隔符
  separator?: string;
}

const props = withDefaults(defineProps<Props>(), {
  value: undefined,
  separator: ',',
});

const userNames = ref<string[]>([]);

// 加载用户详情
const loadUserDetails = async () => {
  if (!props.value) {
    userNames.value = [];
    return;
  }

  const ids = Array.isArray(props.value) ? props.value : [props.value];

  if (ids.length === 0) {
    userNames.value = [];
    return;
  }

  try {
    // 使用 select 接口批量查询
    const res = await requestClient.post('/sys/user/select', {
      pageNum: 1,
      pageSize: ids.length,
      m_IN_id: ids,
      extFieldNames: 'userName',
    });

    if (res && res.length > 0) {
      // 按原顺序排列
      const nameMap = new Map<string, string>(
        res.map((item: any) => [item.value, item.label as string]),
      );
      userNames.value = ids
        .map((id) => nameMap.get(id as string))
        .filter((name): name is string => name !== undefined);
    } else {
      userNames.value = [];
    }
  } catch {
    userNames.value = [];
  }
};

watch(
  () => props.value,
  () => {
    loadUserDetails();
  },
  { immediate: true },
);
</script>

<template>
  <span>
    <template v-if="userNames.length > 0">
      <Tag v-for="(name, index) in userNames" :key="index" color="blue">
        {{ name }}
      </Tag>
    </template>
    <template v-else>-</template>
  </span>
</template>
