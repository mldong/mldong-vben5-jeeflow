<script lang="ts" setup>
import { computed, ref, watch } from 'vue';

import { useVbenDrawer, useVbenForm } from '@vben/common-ui';

import { TabPane, Tabs } from 'ant-design-vue';

import { Description } from '#/components/description';
import { useSchemaStore } from '#/store/schema';
import { schemaToDetailForm } from '#/util/tool';

const schemaStore = useSchemaStore();
const record = ref({
  id: undefined,
  tableName: '',
});
const schema = computed(() => {
  return schemaStore.getSchema(record.value.tableName);
});
const schemaDescItems = computed(() => {
  return schemaToDetailForm(schema.value, {});
});
const [BasicForm, formApi] = useVbenForm({
  showDefaultActions: false,
  ...schema.value,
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
    if (isOpen) {
      schemaStore.requestData(record.value.tableName);
    }
  },
});
watch(
  () => schema.value,
  (val: any) => {
    formApi.setState({
      ...val,
    });
  },
  {
    deep: true,
  },
);
defineExpose(DrawerApi);
</script>
<template>
  <div>
    <Drawer class="w-[70%]" title="预览表单">
      <Tabs>
        <TabPane key="form" tab="表单">
          <BasicForm />
        </TabPane>
        <TabPane key="detail" tab="详情">
          <div class="desc-wrap">
            <div
              v-for="item in schemaDescItems"
              :key="item.field"
              class="desc-card"
            >
              <Description
                :data="{}"
                :label-style="{
                  width: '150px',
                }"
                :schema="item.children"
                :title="schemaDescItems.length === 1 ? undefined : item.label"
              />
            </div>
          </div>
        </TabPane>
      </Tabs>
    </Drawer>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
@import '#/assets/styles/common-detail.less';
</style>
