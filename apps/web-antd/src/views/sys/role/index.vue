<script setup>
import { onMounted, ref, watch } from 'vue';

import { Page } from '@vben/common-ui';
import { usePreferences } from '@vben/preferences';

import { TabPane, Tabs } from 'ant-design-vue';

import { sysMenuAppList } from '#/api/sys/menu';

import RoleList from './list.vue';

const { isDark } = usePreferences();

const menuAppList = ref([]);
const activeKey = ref((import.meta.env.VITE_APP_CODE || 'platform').toString());
onMounted(() => {
  document.documentElement.style.setProperty(
    '--m-background-color',
    isDark.value ? '220deg 13.06% 9%' : 'white',
  );
  sysMenuAppList({}).then((res) => {
    menuAppList.value = res;
  });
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
</script>
<template>
  <RoleList
    :app-code="menuAppList[0].value"
    v-if="menuAppList.length === 1"
    :app-count="menuAppList.length"
  />
  <Page content-class="m-page" v-else>
    <Tabs v-model:active-key="activeKey">
      <TabPane v-for="item in menuAppList" :key="item.value" :tab="item.label">
        <RoleList :app-code="item.value" :app-count="menuAppList.length" />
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
