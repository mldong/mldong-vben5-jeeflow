<script setup lang="ts">
import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { Button, Space } from 'ant-design-vue';

import DetailDrawer from './detail.vue';
import FormModal from './form.vue';

const formModalRef = ref();
const openAddFormModal = () => {
  formModalRef.value.setData({
    content: '外部传递的数据 content',
    payload: '外部传递的数据 payload',
  });
  formModalRef.value.open();
};

const detailDrawerRef = ref();
const openDetailDrawer = () => {
  detailDrawerRef.value.setData({
    content: '外部传递的数据 content',
    payload: '外部传递的数据 payload',
  });
  detailDrawerRef.value.open();
};
</script>
<template>
  <Page>
    <Space>
      <Button type="primary" @click="openAddFormModal">新增用户</Button>
      <Button type="primary" @click="openDetailDrawer">打开用户详情</Button>
    </Space>
    <FormModal ref="formModalRef" />
    <DetailDrawer ref="detailDrawerRef" />
  </Page>
</template>
<style lang="less" scoped></style>
