<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenForm, useVbenModal } from '@vben/common-ui';

import { TabPane, Tabs } from 'ant-design-vue';

import { devSchemaDetail, devSchemaGetByTableName } from '#/api/dev/schema';
import { updateDetailFormTheme, vbenFormToDetailForm } from '#/util/tool';

import { formSchamas } from './schemas';

const record = ref();
const [SchemaDetail, formApi] = useVbenForm({
  showDefaultActions: false,
  ...vbenFormToDetailForm(formSchamas),
});
const schemaData = ref({});
const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData()?.record : {};
    if (isOpen) {
      updateDetailFormTheme(formSchamas, formApi);
      formApi.setValues(record.value, false);
      devSchemaDetail({
        id: record.value?.id,
      }).then((data) => {
        record.value = data;
        formApi.setValues(data, false);
      });
      devSchemaGetByTableName({
        tableName: record.value.tableName,
      }).then((res) => {
        schemaData.value = res;
      });
    }
  },
});
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal class="w-[60%]" :title="$t('dev.schema.detailTitle')">
      <Tabs>
        <TabPane key="detail" :tab="$t('common.detail')">
          <SchemaDetail />
        </TabPane>
        <TabPane key="schema" :tab="$t('dev.schema.metadata')">
          <pre>{{ schemaData }}</pre>
        </TabPane>
      </Tabs>
    </Modal>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
