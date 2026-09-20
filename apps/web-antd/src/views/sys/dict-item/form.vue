<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  sysDictItemDetail,
  sysDictItemSave,
  sysDictItemUpdate,
} from '#/api/sys/dict-item';

import { formSchamas } from './schemas';

const props = defineProps({
  dictId: {
    type: [String, Number],
    default: undefined,
  },
});
const record = ref();
const isUpdate = ref(false);
const gridApi = ref();
const [DictItemForm, formApi] = useVbenForm({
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
      sysDictItemDetail({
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
          ? sysDictItemUpdate
          : sysDictItemSave;
        submitApi({
          ...values,
          dictId: props.dictId,
        })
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
        ? $t('sys.dictItem.editDictItem')
        : $t('sys.dictItem.addDictItem')
    "
    class="w-[40%]"
  >
    <div class="common-form">
      <DictItemForm />
    </div>
  </Modal>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
