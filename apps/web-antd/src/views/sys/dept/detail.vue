<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenForm, useVbenModal } from '@vben/common-ui';

import { sysDeptDetail } from '#/api/sys/dept';
import { updateDetailFormTheme, vbenFormToDetailForm } from '#/util/tool';

import { formSchamas, parseLeaderIds } from './schemas';

const record = ref();
const [DictDetail, formApi] = useVbenForm({
  showDefaultActions: false,
  ...vbenFormToDetailForm(formSchamas),
});
const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData()?.record : {};
    if (isOpen) {
      updateDetailFormTheme(formSchamas, formApi);
      formApi.setValues(
        { ...record.value, leaderIds: parseLeaderIds(record.value?.leaderIds) },
        false,
      );
      sysDeptDetail({
        id: record.value?.id,
      }).then((data) => {
        data.leaderIds = parseLeaderIds(data.leaderIds);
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
    <Modal class="w-[40%]" :title="$t('sys.dept.deptDetail')">
      <DictDetail />
    </Modal>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
