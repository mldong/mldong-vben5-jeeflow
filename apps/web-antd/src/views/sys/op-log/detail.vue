<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenForm, useVbenModal } from '@vben/common-ui';

import { sysOpLogDetail } from '#/api/sys/op-log';
import { updateDetailFormTheme, vbenFormToDetailForm } from '#/util/tool';

import { formSchamas } from './schemas';

const record = ref();
const [OpLogDetail, formApi] = useVbenForm({
  showDefaultActions: false,
  ...vbenFormToDetailForm(formSchamas),
});
const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData()?.record : {};
    if (isOpen) {
      updateDetailFormTheme(formSchamas, formApi);
      formApi.setValues(record.value, false);
      sysOpLogDetail({
        id: record.value?.id,
      }).then((data) => {
        record.value = data;
        formApi.setValues(data, false);
      });
    }
  },
});
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal class="w-[60%]" :title="$t('sys.opLog.detailTitle')">
      <OpLogDetail />
    </Modal>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
