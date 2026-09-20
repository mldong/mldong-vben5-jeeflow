<script lang="ts" setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { preferencesManager } from '@vben/preferences';

import { Button, message } from 'ant-design-vue';

import { devSchemaDetail, updateDesigner } from '#/api/dev/schema';
import { FormDesigner } from '#/components/form-designer';
import { Icon } from '#/components/icon';

const route = useRoute();
const router = useRouter();
const record = ref({});
const loading = ref(false);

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
  preferencesManager.updatePreferences({ sidebar: { collapsed: true } });
});

onBeforeUnmount(() => {
  // 离开时展开侧边栏
  preferencesManager.updatePreferences({ sidebar: { collapsed: false } });
});

const handleSave = (data: any) => {
  updateDesigner(data).then((res: any) => {
    message.success($t('common.saveSuccess'));
    record.value = res;
  });
};

const handleBack = () => {
  router.push('/dev/schema/index');
};
</script>
<template>
  <Page
    auto-content-height
    content-class="overflow-hidden"
    :title="$t('dev.schema.formDesign')"
  >
    <template #extra>
      <Button @click="handleBack">
        <Icon icon="ant-design:arrow-left-outlined" />
        {{ $t('dev.schema.backToList') }}
      </Button>
    </template>
    <FormDesigner v-model:record="record" @save="handleSave" />
  </Page>
</template>
