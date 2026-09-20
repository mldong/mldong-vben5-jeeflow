<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenForm, useVbenModal } from '@vben/common-ui';

import {
  sysTaskExecutionHistoryDetail,
  sysTaskExecutionQueueDetail,
} from '#/api/sys/task-execution-queue';
import { updateDetailFormTheme, vbenFormToDetailForm } from '#/util/tool';

import { formSchamas, historyFormSchamas } from './schemas';

const props = defineProps({
  type: {
    type: String,
    default: 'Queue',
  },
});
const record = ref();
const [TaskExecutionQueueDetail, formApi] = useVbenForm({
  showDefaultActions: false,
  ...vbenFormToDetailForm(
    props.type === 'Queue' ? formSchamas : historyFormSchamas,
  ),
});
const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData()?.record : {};
    if (isOpen) {
      updateDetailFormTheme(
        props.type === 'Queue' ? formSchamas : historyFormSchamas,
        formApi,
      );
      formApi.setValues(record.value, false);
      const apiFun =
        props.type === 'Queue'
          ? sysTaskExecutionQueueDetail
          : sysTaskExecutionHistoryDetail;
      apiFun({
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
    <Modal
      class="w-[40%]"
      :title="
        type === 'Queue'
          ? $t('sys.taskQueue.queueDetail')
          : $t('sys.taskQueue.historyDetail')
      "
    >
      <TaskExecutionQueueDetail />
    </Modal>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
