<script lang="ts" setup>
import { computed, markRaw, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Description } from '#/components/description';
import { useSchemaStore } from '#/store/schema';
import { schemaToDetailForm } from '#/util/tool';

const props = defineProps({
  tableName: {
    type: String,
    default: '',
  },
  view: {
    type: Boolean,
    default: false,
  },
});
const BasicForm = ref();

const schemaStore = useSchemaStore();
const schema = computed(() => {
  return schemaStore.getSchema(props.tableName);
});
const schemaDescItems = computed(() => {
  return schemaToDetailForm(schema.value, {});
});
const render = () => {
  schemaStore.requestData(props.tableName).then(() => {
    const [Form] = useVbenForm({
      showDefaultActions: false,
      ...schema.value,
    });
    BasicForm.value = markRaw(Form);
  });
};
onMounted(() => {
  render();
});
watch(
  () => props.tableName,
  () => {
    render();
  },
  {
    immediate: true,
    deep: true,
  },
);
watch(
  () => schema.value,
  () => {
    render();
  },
  {
    immediate: true,
    deep: true,
  },
);
</script>
<template>
  <div v-if="view" class="desc-wrap">
    <div v-for="item in schemaDescItems" :key="item.field" class="desc-card">
      <Description
        :data="{}"
        :label-style="{
          width: '120px',
        }"
        :schema="item.children"
        :title="schemaDescItems.length === 1 ? undefined : item.label"
      />
    </div>
  </div>
  <component :is="BasicForm" v-else />
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
@import '#/assets/styles/common-detail.less';
</style>
