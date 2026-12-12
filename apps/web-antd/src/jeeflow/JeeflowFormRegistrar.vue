<script setup lang="ts">
import { useJeeflowUi } from '@mldong/jeeflow-ui';

import { registerHostForms } from './register-forms';

defineOptions({ name: 'JeeflowFormRegistrar' });

const { registerForm } = useJeeflowUi();
registerHostForms(registerForm);
</script>

<template>
  <slot></slot>
</template>
