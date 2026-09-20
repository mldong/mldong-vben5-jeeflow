<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { sysDeptDetail, sysDeptSave, sysDeptUpdate } from '#/api/sys/dept';

import { formSchamas, parseLeaderIds, stringifyLeaderIds } from './schemas';

const record = ref();
const isUpdate = ref(false);
const gridApi = ref();
const [DeptForm, formApi] = useVbenForm({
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
      sysDeptDetail({
        id: record.value?.id,
      }).then((data) => {
        if (data.sort) {
          data.sort = Number(data.sort);
        }
        data.leaderIds = parseLeaderIds(data.leaderIds);
        formApi.setValues(data);
      });
    } else {
      formApi.setValues({
        ...record.value,
        leaderIds: parseLeaderIds(record.value?.leaderIds),
      });
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        gridApi.value?.resetExpandRowKeys();
        const values = await formApi.getValues();
        modalApi.setState({ loading: true, confirmLoading: true });
        const submitApi = record.value?.id ? sysDeptUpdate : sysDeptSave;
        submitApi({
          ...values,
          leaderIds: stringifyLeaderIds(values.leaderIds),
        })
          .then(() => {
            message.success('保存成功');
            gridApi.value?.reload();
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
  <Modal :title="isUpdate ? '编辑部门' : '新增部门'" class="w-[40%]">
    <div class="common-form">
      <DeptForm />
    </div>
  </Modal>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
