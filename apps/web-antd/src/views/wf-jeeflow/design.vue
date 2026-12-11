<script lang="ts" setup>
import { Page } from '@vben/common-ui';

import { JfProcessDesignPage } from '@mldong/jeeflow-ui';
</script>

<template>
  <Page auto-content-height>
    <div class="flex h-full flex-col">
      <JfProcessDesignPage :show-header="false" />
    </div>
  </Page>
</template>
