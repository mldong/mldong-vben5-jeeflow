<script setup>
import { computed, onMounted, ref, watch } from 'vue';

import { useAccess } from '@vben/access';
import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { usePreferences } from '@vben/preferences';

import { TabPane, Tabs } from 'ant-design-vue';

import TaskList from './list.vue';

const { isDark } = usePreferences();
const { hasAccessByCodes } = useAccess();
const taskListRef = ref({});
const tabList = computed(() => {
  const res = [];
  if (hasAccessByCodes(['admin', 'sys:taskExecutionQueue:page'])) {
    res.push({
      label: $t('sys.taskQueue.pendingTasks'),
      value: 'Queue',
    });
  }
  if (hasAccessByCodes(['admin', 'sys:taskExecutionHistory:page'])) {
    res.push({
      label: $t('sys.taskQueue.history'),
      value: 'History',
    });
  }
  return res;
});
const activeKey = ref('Queue');
onMounted(() => {
  document.documentElement.style.setProperty(
    '--m-background-color',
    isDark.value ? '220deg 13.06% 9%' : 'white',
  );
});
watch(
  () => isDark.value,
  (val) => {
    document.documentElement.style.setProperty(
      '--m-background-color',
      val ? '220deg 13.06% 9%' : 'white',
    );
  },
);
const refreshQueue = (key) => {
  if (key === 'Queue') {
    activeKey.value = 'Queue';
    taskListRef.value?.Queue?.getGridApi()?.reload();
  } else {
    // activeKey.value = 'History';
    taskListRef.value?.History?.getGridApi()?.reload();
  }
};
</script>
<template>
  <Page content-class="m-page">
    <Tabs v-model:active-key="activeKey">
      <TabPane v-for="item in tabList" :key="item.value" :tab="item.label">
        <TaskList
          :type="item.value"
          @refresh="refreshQueue"
          :ref="(el) => (taskListRef[item.value] = el)"
        />
      </TabPane>
    </Tabs>
  </Page>
</template>
<style>
:root {
  --m-background-color: white; /* 默认背景色 */
}
</style>
<style lang="less" scoped>
:deep(.ant-tabs-nav-wrap) {
  background-color: var(--m-background-color);
  padding-left: 1rem;
}
:deep(.ant-tabs-content) {
  height: calc(var(--vben-content-height) - 66px);
}
:deep(.m-page) {
  padding: 0 !important;
}
</style>
