<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenDrawer } from '@vben/common-ui';

import { TabPane, Tabs } from 'ant-design-vue';

import DynamicSchemaForm from '#/components/dynamic-schema-form/dynamic-schema-form.vue';

import DynamicTable from './table.vue';

const record = ref({
  id: undefined,
  tableName: '',
});
const [Drawer, DrawerApi] = useVbenDrawer({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen
      ? DrawerApi.getData()?.record
      : {
          id: undefined,
          tableName: '',
        };
  },
});
defineExpose(DrawerApi);
</script>
<template>
  <div>
    <Drawer class="w-[70%]" :title="$t('dev.schema.previewForm')">
      <Tabs>
        <TabPane key="form" :tab="$t('dev.schema.formTab')">
          <DynamicSchemaForm :table-name="record.tableName" />
        </TabPane>
        <TabPane key="detail" :tab="$t('common.detail')">
          <DynamicSchemaForm :table-name="record.tableName" :view="true" />
        </TabPane>
        <TabPane key="table" :tab="$t('dev.schema.tableTab')">
          <DynamicTable :table-name="record.tableName" />
        </TabPane>
      </Tabs>
    </Drawer>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
