<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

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
    if (!isOpen) {
      return;
    }
    // setValues 是 merge 语义：detail 不带 ext 键时不会覆盖表单里的旧值，
    // 故先重置再回填，不依赖弹窗 destroyOnClose 的隐式保护
    formApi.resetForm();
    if (isUpdate.value) {
      sysDeptDetail({
        id: record.value?.id,
      }).then((data) => {
        if (data.sort) {
          data.sort = Number(data.sort);
        }
        data.leaderIds = parseLeaderIds(data.leaderIds);
        formApi.setValues({ ...data, ext: data.ext ?? {} });
      });
    } else {
      formApi.setValues({
        ...record.value,
        leaderIds: parseLeaderIds(record.value?.leaderIds),
        ext: record.value?.ext ?? {},
      });
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
        gridApi.value?.resetExpandRowKeys();
        const values = await formApi.getValues();
        // 空值语言键不落库；ext.i18n 全空则移除整键，但 ext 整包照常回传
        if (values.ext?.i18n) {
          for (const lang of Object.keys(values.ext.i18n)) {
            if (!values.ext.i18n[lang]) {
              delete values.ext.i18n[lang];
            }
          }
          if (Object.keys(values.ext.i18n).length === 0) {
            delete values.ext.i18n;
          }
        }
        modalApi.setState({ loading: true, confirmLoading: true });
        const submitApi = record.value?.id ? sysDeptUpdate : sysDeptSave;
        submitApi({
          ...values,
          leaderIds: stringifyLeaderIds(values.leaderIds),
        })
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
    :title="isUpdate ? $t('sys.dept.editDept') : $t('sys.dept.addDept')"
    class="w-[40%]"
  >
    <div class="common-form">
      <DeptForm />
    </div>
  </Modal>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
