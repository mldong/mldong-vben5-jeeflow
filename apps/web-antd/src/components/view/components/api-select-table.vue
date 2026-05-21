<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    labelField?: string;
    separator?: string;
    value?: any | any[];
    valueField?: string;
  }>(),
  {
    labelField: 'name',
    separator: ', ',
    value: undefined,
    valueField: 'id',
  },
);

defineEmits<{
  'update:value': [val: any];
}>();

const displayText = computed(() => {
  if (props.value === undefined || props.value === null) return '';
  if (Array.isArray(props.value)) {
    return props.value
      .map((v) =>
        typeof v === 'object' ? v[props.labelField] || v[props.valueField] : v,
      )
      .join(props.separator);
  }
  return typeof props.value === 'object'
    ? props.value[props.labelField] || props.value[props.valueField]
    : props.value;
});
</script>

<template>
  <span>{{ displayText }}</span>
</template>
