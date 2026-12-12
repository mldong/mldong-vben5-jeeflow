<script lang="ts" setup>
import { ref } from 'vue';

import { Page } from '@vben/common-ui';

import { JfProcessDesignPage } from '@mldong/jeeflow-ui';

import { IconPicker } from '#/components/form';

import ProcessPropsDrawer from './designer/process-drawer.vue';
import TaskPropsDrawer from './designer/task-drawer.vue';

const taskDrawerRef = ref();
const processDrawerRef = ref();

function handleTaskClick(payload: { event: any; lf: any }) {
  taskDrawerRef.value?.open(payload?.event?.data, payload?.lf);
}

function handleBlankContextmenu(payload: { event: any; lf: any }) {
  payload?.event?.e?.preventDefault?.();
  processDrawerRef.value?.open(payload?.lf);
}
</script>

<template>
  <Page auto-content-height>
    <div class="flex h-full flex-col">
      <JfProcessDesignPage
        :show-header="false"
        :host-designer-panels="true"
        @designer-task-click="handleTaskClick"
        @designer-blank-contextmenu="handleBlankContextmenu"
      >
        <template #icon-picker="{ value, update }">
          <IconPicker :value="value" @update:value="update" />
        </template>
      </JfProcessDesignPage>
    </div>
  </Page>
  <TaskPropsDrawer ref="taskDrawerRef" />
  <ProcessPropsDrawer ref="processDrawerRef" />
</template>
