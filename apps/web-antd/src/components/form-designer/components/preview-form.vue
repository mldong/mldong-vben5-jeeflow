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
    <Drawer class="w-[70%]" title="预览表单">
      <Tabs>
        <TabPane key="form" tab="表单">
          <DynamicSchemaForm :schema-data="record" />
        </TabPane>
        <TabPane key="detail" tab="详情">
          <DynamicSchemaForm :schema-data="record" :view="true" />
        </TabPane>
        <TabPane key="table" tab="表格">
          <SchemaTable
            v-if="record && Object.keys(record).length > 0"
            :schema-data="record"
          />
          <div
            v-else
            class="flex h-48 items-center justify-center text-gray-400"
          >
            暂无表格数据
          </div>
        </TabPane>
        <TabPane key="form-schema" tab="表单元数据">
          <pre>{{ schemaToFormOptions(record) }}</pre>
        </TabPane>
        <TabPane key="schema" tab="原始元数据">
          <pre>{{ record }}</pre>
        </TabPane>
      </Tabs>
    </Drawer>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
