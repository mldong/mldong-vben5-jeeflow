<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { devSchemaDetail } from '#/api/dev/schema';
import { FormDesigner } from '#/components/form-designer';

const record = ref({});
const [Modal, ModalApi] = useVbenModal({
  fullscreen: true,
  footer: false,
  fullscreenButton: false,
  onOpenChange(isOpen) {
    if (isOpen) {
      devSchemaDetail({
        id: ModalApi.getData()?.record?.id,
      }).then((res) => {
        record.value = res;
      });
    }
  },
});
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal title="表单设计">
      <FormDesigner v-model:record="record" />
    </Modal>
  </div>
</template>
<style lang="less" scoped></style>
