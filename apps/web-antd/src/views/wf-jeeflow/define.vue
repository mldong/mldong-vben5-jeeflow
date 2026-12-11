<script lang="ts" setup>
import { useTemplateRef } from 'vue';

import { Page } from '@vben/common-ui';

import { JfProcessDefinePage } from '@mldong/jeeflow-ui';

import { usePageActivationRefresh } from '#/jeeflow/use-page-activation';

const pageRef = useTemplateRef<any>('pageRef');
usePageActivationRefresh(pageRef);
</script>

<template>
  <Page auto-content-height>
    <JfProcessDefinePage ref="pageRef" :show-header="false" />
  </Page>
</template>
