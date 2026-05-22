<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { preferencesManager } from '@vben/preferences';

import { Button, message } from 'ant-design-vue';

import { devSchemaDetail, updateDesigner } from '#/api/dev/schema';
import { FormDesigner } from '#/components/form-designer';
import { Icon } from '#/components/icon';

const route = useRoute();
const router = useRouter();
const record = ref({});
const loading = ref(false);
// 记录原始侧边栏状态
const originalCollapsed = ref(false);

onMounted(() => {
  const id = route.query.id as string;
  if (id) {
    loading.value = true;
    devSchemaDetail({ id })
      .then((res) => {
        record.value = res;
      })
      .finally(() => {
        loading.value = false;
      });
  }
  // 收缩侧边栏
  originalCollapsed.value =
    preferencesManager.getPreferences().sidebar.collapsed;
  preferencesManager.updatePreferences({ sidebar: { collapsed: true } });
});

onBeforeUnmount(() => {
  // 恢复原始侧边栏状态
  preferencesManager.updatePreferences({
    sidebar: { collapsed: originalCollapsed.value },
  });
});

const handleSave = (data: any) => {
  updateDesigner(data).then((res: any) => {
    message.success('保存成功');
    record.value = res;
  });
};

const handleBack = () => {
  router.push('/dev/schema/index');
};
</script>
<template>
  <Page auto-content-height content-class="overflow-hidden" title="表单设计">
    <template #extra>
      <Button @click="handleBack">
        <Icon icon="ant-design:arrow-left-outlined" />
        返回列表
      </Button>
    </template>
    <FormDesigner v-model:record="record" @save="handleSave" />
  </Page>
</template>
