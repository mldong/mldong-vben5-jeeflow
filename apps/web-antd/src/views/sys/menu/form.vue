<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import { sysMenuDetail, sysMenuSave, sysMenuUpdate } from '#/api/sys/menu';

import { formSchamas } from './schemas';

const record = ref();
const isUpdate = ref(false);
const gridApi = ref();
const [MenuForm, formApi] = useVbenForm({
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
      sysMenuDetail({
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
        // ext.i18n 全空则移除该键，避免落库空对象（仅清理本功能新增键，零转换）
        if (values.ext?.i18n && !Object.values(values.ext.i18n).some(Boolean)) {
          delete values.ext.i18n;
        }
        modalApi.setState({ loading: true, confirmLoading: true });
        const submitApi = record.value?.id ? sysMenuUpdate : sysMenuSave;
        submitApi(values)
          .then(() => {
            message.success($t('common.saveSuccess'));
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
  <Modal
    :title="isUpdate ? $t('sys.menu.editMenu') : $t('sys.menu.addMenu')"
    class="w-[60%]"
  >
    <div class="common-form">
      <MenuForm />
    </div>
  </Modal>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
