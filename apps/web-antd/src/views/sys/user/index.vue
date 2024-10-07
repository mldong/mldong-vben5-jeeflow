<script setup lang="ts">
import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button } from 'ant-design-vue';

import FormModal from './form.vue';

const formModalRef = ref();
const openAddFormModal = () => {
  formModalRef.value.setData({
    content: '外部传递的数据 content',
    payload: '外部传递的数据 payload',
  });
  formModalRef.value.open();
};
</script>
<template>
  <Page>
    <Button type="primary" @click="openAddFormModal">新增用户</Button>
    <FormModal ref="formModalRef" />
  </Page>
</template>
<style lang="less" scoped></style>
