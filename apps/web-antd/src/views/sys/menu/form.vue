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
    if (!isOpen) {
      return;
    }
    // setValues 是 merge 语义：detail 不带 ext 键时不会覆盖表单里的旧值，
    // 故先重置再回填，不依赖弹窗 destroyOnClose 的隐式保护
    formApi.resetForm();
    if (isUpdate.value) {
      sysMenuDetail({
        id: record.value?.id,
      }).then((data) => {
        formApi.setValues({ ...data, ext: data.ext ?? {} });
      });
    } else {
      formApi.setValues({
        ...record.value,
        ext: record.value?.ext ?? {},
      });
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (e.valid) {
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
        // 根级菜单「所属上级」留空时 getValues() 不带 parentId 键，而各栈把它判成必填
        // （框架缺陷 2026-09-25 拍 B：后端不放宽，前端统一送 '0' 表示根级）
        if (!values.parentId) {
          values.parentId = '0';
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
