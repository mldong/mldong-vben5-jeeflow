<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import { message } from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  sysConfigDetail,
  sysConfigSave,
  sysConfigUpdate,
} from '#/api/sys/config';
import { reloadSiteConfig } from '#/store/site';

import { validateConfigValue } from './config-value-registry';
import { formSchamas } from './schemas';
import { SITE_CONFIG_CODE } from './site-config';

const record = ref();
const isUpdate = ref(false);
const gridApi = ref();
const [ConfigForm, formApi] = useVbenForm({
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
      sysConfigDetail({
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
        const validateError = validateConfigValue(values.code, values.content);
        if (validateError) {
          message.error(validateError);
          return;
        }
        modalApi.setState({ loading: true, confirmLoading: true });
        const submitApi = record.value?.id ? sysConfigUpdate : sysConfigSave;
        submitApi(values)
          .then(async () => {
            message.success($t('common.saveSuccess'));
            if (
              String(values.code ?? '')
                .trim()
                .toUpperCase() === SITE_CONFIG_CODE
            ) {
              await reloadSiteConfig();
            }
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
    :title="isUpdate ? $t('sys.config.editTitle') : $t('sys.config.addTitle')"
    class="w-[40%]"
  >
    <div class="common-form">
      <ConfigForm />
    </div>
  </Modal>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
