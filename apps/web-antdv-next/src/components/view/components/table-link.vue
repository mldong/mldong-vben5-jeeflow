<script setup lang="ts">
import { useRouter } from 'vue-router';

interface Props {
  /** 绑定的值（ID） */
  value?: number | string;
  /** 目标路由 name（推荐） */
  routeName?: string;
  /** 目标路由 path */
  routePath?: string;
  /** 额外传递的 query 参数 */
  query?: Record<string, any>;
  /** 显示文本 */
  label?: string;
}

const props = withDefaults(defineProps<Props>(), {
  value: '',
  routeName: '',
  routePath: '',
  query: () => ({}),
  label: '',
});

const _emit = defineEmits<{
  'update:value': [value: number | string];
}>();

const router = useRouter();

// 点击跳转（全部使用 query ✅）
const handleClick = () => {
  if (!props.value) return;

  const queryParams = {
    ...props.query,
    id: props.value,
  };

  // 优先使用 name + query（最标准）
  if (props.routeName) {
    router.push({
      name: props.routeName,
      query: queryParams,
    });
  } else if (props.routePath) {
    router.push({
      path: props.routePath,
      query: queryParams,
    });
  }
};
</script>

<template>
  <div
    v-if="value"
    class="underlined-link inline-block cursor-pointer text-primary"
    @click="handleClick"
  >
    {{ label || value }}
  </div>
  <span v-else class="text-gray-400">—</span>
</template>

<style scoped>
.underlined-link {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.underlined-link:hover {
  opacity: 0.8;
}

.text-primary {
  color: #165dff;
}
</style>
