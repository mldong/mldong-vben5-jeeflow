<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter';
import { sysUserDetail, sysUserSave, sysUserUpdate } from '#/api/sys/user';

import { formSchamas } from './schemas';

const record = ref();

const [UserForm, formApi] = useVbenForm({
  showDefaultActions: false,
  ...formSchamas,
});
const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen) {
    record.value = isOpen ? modalApi.getData()?.record : {};
    sysUserDetail({
      id: record.value?.id,
    }).then((data) => {
      formApi.setValues(data);
    });
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });
        const submitApi = record.value?.id ? sysUserUpdate : sysUserSave;
        submitApi(values)
          .then(() => {
            message.success('保存成功');
            modalApi.close();
          })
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
  <Modal class="w-[60%]" title="添加用户">
    <div class="common-form">
      <UserForm />
    </div>
  </Modal>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
