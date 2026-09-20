<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  devSchemaFieldDetail,
  devSchemaFieldSave,
  devSchemaFieldUpdate,
} from '#/api/dev/schema-field';

import { formSchamas } from './schemas';

const record = ref();
const isUpdate = ref(false);
const gridApi = ref();
const [BasicForm, formApi] = useVbenForm({
  showDefaultActions: false,
  ...formSchamas,
});
const [Modal, modalApi] = useVbenModal({
  closeOnClickModal: false,
  onOpenChange(isOpen) {
    isUpdate.value = modalApi.getData()?.isUpdate ?? false;
    record.value = isOpen ? modalApi.getData()?.record || {} : {};
    gridApi.value = isOpen ? modalApi.getData()?.gridApi : null;
    if (isOpen && isUpdate.value) {
      devSchemaFieldDetail({
        id: record.value?.id,
      }).then((data) => {
        formApi.setValues(data);
      });
    } else {
      formApi.setValues(record.value);
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });
        const submitApi = record.value?.id
          ? devSchemaFieldUpdate
          : devSchemaFieldSave;
        submitApi(values)
          .then(() => {
            message.success($t('common.saveSuccess'));
            if (isUpdate.value) {
              gridApi.value?.query();
            } else {
              gridApi.value?.reload();
            }
            modalApi.close();
          })
          .catch(() => {})
          .finally(() => {
            modalApi.setState({ loading: false, confirmLoading: false });
          });
      }
    });
  },
});
defineExpose(modalApi);
</script>
<template>
  <Modal
    :title="
      isUpdate
        ? $t('dev.schemaField.editTitle')
        : $t('dev.schemaField.createTitle')
    "
    class="w-[60%]"
  >
    <div class="common-form">
      <BasicForm />
    </div>
  </Modal>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
