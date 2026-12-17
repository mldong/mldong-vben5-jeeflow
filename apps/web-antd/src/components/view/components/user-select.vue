<script setup lang="ts">
import { ref, watch } from 'vue';

import { Tag } from 'ant-design-vue';

import { requestClient } from '#/api/request';

interface Props {
  // 值：单选为用户ID，多选为用户ID数组（valueMode='field' 时为 valueField 对应字段值，如 userName）
  value?: any;
  // 分隔符
  separator?: string;
  // 值字段（默认 id；valueMode='field' 时按该字段查询与回显，如 userName）
  valueField?: string;
  // 值语义：id=值始终是用户ID；field=值取自 valueField 对应字段（如 userName）
  valueMode?: 'field' | 'id';
}

const props = withDefaults(defineProps<Props>(), {
  value: undefined,
  separator: ',',
  valueField: 'id',
  valueMode: 'id',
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

  const byField = props.valueMode === 'field';
  try {
    const extFieldNames = ['userName'];
    if (
      byField &&
      props.valueField !== 'userName' &&
      !extFieldNames.includes(props.valueField)
    ) {
      extFieldNames.push(props.valueField);
    }
    // 使用 select 接口批量查询
    const res = await requestClient.post('/sys/user/select', {
      pageNum: 1,
      pageSize: ids.length,
      [`m_IN_${byField ? props.valueField : 'id'}`]: ids,
      extFieldNames: extFieldNames.join(','),
    });

    if (res && res.length > 0) {
      // 按原顺序排列
      const nameMap = new Map<string, string>(
        res.map((item: any) => [
          String(
            byField ? (item.ext?.[props.valueField] ?? item.value) : item.value,
          ),
          item.label as string,
        ]),
      );
      userNames.value = ids
        .map((id) => {
          const name = nameMap.get(String(id));
          if (name !== undefined) {
            return name;
          }
          // 字段语义：查不到的项保留原值展示，不吞掉已配置值
          return byField ? String(id) : undefined;
        })
        .filter((name): name is string => name !== undefined);
    } else {
      userNames.value = byField ? ids.map(String) : [];
    }
  } catch {
    userNames.value = byField ? ids.map(String) : [];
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
