<script setup lang="ts">
import { ref, watch } from 'vue';

import { Tag } from 'ant-design-vue';

import { sysUserDetail } from '#/api/sys/user';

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
  const names: string[] = [];

  for (const id of ids) {
    if (id) {
      try {
        const detail = await sysUserDetail({ id });
        if (detail) {
          names.push(detail.realName || detail.nickName || detail.userName);
        }
      } catch {
        // 忽略错误
      }
    }
  }

  userNames.value = names;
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
