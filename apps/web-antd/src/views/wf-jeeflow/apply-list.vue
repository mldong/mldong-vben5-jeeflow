<script lang="ts" setup>
import { useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';

import { Page } from '@vben/common-ui';

import { JfApplyListPage } from '@mldong/jeeflow-ui';

import { usePageActivationRefresh } from '#/jeeflow/use-page-activation';

const router = useRouter();
const pageRef = useTemplateRef<any>('pageRef');
usePageActivationRefresh(pageRef);

const gotoRoutes: Record<string, string> = {
  mine: '/wf/process-instance/index',
  todo: '/wf/process-task/todo',
  done: '/wf/process-task/done',
  cc: '/wf/process-instance/cc-list',
};

function onGoto(key: string) {
  const path = gotoRoutes[key];
  if (path) router.push(path);
}
</script>

<template>
  <Page auto-content-height>
    <JfApplyListPage ref="pageRef" :show-header="false" @goto="onGoto" />
  </Page>
</template>
