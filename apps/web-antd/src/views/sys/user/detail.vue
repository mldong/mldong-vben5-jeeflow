<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenForm, useVbenModal } from '@vben/common-ui';

import { sysUserDetail } from '#/api/sys/user';
import { vbenFormToDetailForm } from '#/util/tool';

import { formSchamas } from './schemas';

const record = ref();
const [ConfigDetail, formApi] = useVbenForm({
  showDefaultActions: false,
  ...vbenFormToDetailForm(formSchamas),
});
const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData()?.record : {};
    if (isOpen) {
      formApi.setValues({
        ...record.value,
        roleIdList: record.value.roleIds ? record.value.roleIds.split(',') : [],
      });
      sysUserDetail({
        id: record.value?.id,
      }).then((data) => {
        record.value = data;
        formApi.setValues({
          ...data,
          roleIdList: data.roleIds ? data.roleIds.split(',') : [],
        });
      });
    }
  },
});
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal class="w-[60%]" title="用户详情">
      <ConfigDetail />
    </Modal>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
