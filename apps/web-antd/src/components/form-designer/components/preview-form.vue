<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { TabPane, Tabs } from 'ant-design-vue';

import DynamicSchemaForm from '#/components/dynamic-schema-form/dynamic-schema-form.vue';
import { SchemaTable } from '#/components/schema-table';
import { schemaToFormOptions } from '#/store/schema';

const record = ref<any>({});
const [Drawer, DrawerApi] = useVbenDrawer({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? DrawerApi.getData()?.record : {};
  },
});
defineExpose(DrawerApi);
</script>
<template>
  <div>
    <Drawer class="w-[70%]" :title="$t('dev.designer.previewForm')">
      <Tabs>
        <TabPane key="form" :tab="$t('dev.designer.tabForm')">
          <DynamicSchemaForm :schema-data="record" />
        </TabPane>
        <TabPane key="detail" :tab="$t('common.detail')">
          <DynamicSchemaForm :schema-data="record" :view="true" />
        </TabPane>
        <TabPane key="table" :tab="$t('dev.designer.tabTable')">
          <SchemaTable
            v-if="record && Object.keys(record).length > 0"
            :schema-data="record"
          />
          <div
            v-else
            class="flex h-48 items-center justify-center text-gray-400"
          >
            {{ $t('dev.designer.noTableData') }}
          </div>
        </TabPane>
        <TabPane key="form-schema" :tab="$t('dev.designer.tabFormSchema')">
          <pre>{{ schemaToFormOptions(record) }}</pre>
        </TabPane>
        <TabPane key="schema" :tab="$t('dev.designer.tabRawSchema')">
          <pre>{{ record }}</pre>
        </TabPane>
      </Tabs>
    </Drawer>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
