<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { devSchemaDetail, updateDesigner } from '#/api/dev/schema';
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
const handleSave = (data: any) => {
  updateDesigner(data).then((res: any) => {
    message.success('保存成功');
    record.value = res;
  });
};
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal title="表单设计">
      <FormDesigner v-model:record="record" @save="handleSave" />
    </Modal>
  </div>
</template>
<style lang="less" scoped></style>
