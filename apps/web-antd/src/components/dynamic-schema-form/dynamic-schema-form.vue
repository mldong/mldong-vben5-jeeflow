<script lang="ts" setup>
import { computed, markRaw, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Alert, Space, Spin, Tag } from 'ant-design-vue';

import { schemaToFormOptions, useSchemaStore } from '#/store/schema';
import { updateDetailFormTheme, vbenFormToDetailForm } from '#/util/tool';

const props = defineProps({
  tableName: {
    type: String,
    default: '',
  },
  data: {
    type: Object,
    default: () => ({}),
  },
  view: {
    type: Boolean,
    default: false,
  },
  addFieldPrefix: {
    // 追加字段前辍
    type: String,
    default: '',
  },
  schemaData: {
    // 后端的schema数据
    type: Object,
    default: () => ({}),
  },
});
const schemaStore = useSchemaStore();
const schema = computed(() => {
  if (props.tableName) {
    return schemaStore.getSchema(props.tableName);
  }
  if (Object.keys(props.schemaData).length > 0) {
    return schemaToFormOptions(props.schemaData);
  }
  return {};
});

const formObj = computed(() => {
  const [Form, api] = useVbenForm({
    showDefaultActions: false,
    ...schema.value,
  });
  const [DetailForm, detailApi] = useVbenForm({
    showDefaultActions: false,
    ...vbenFormToDetailForm(schema.value),
  });
  updateDetailFormTheme(schema.value, detailApi);
  detailApi?.setValues(cData.value);
  return {
    form: Form,
    api,
    detailForm: DetailForm,
    detailApi,
  };
});
const tableNotExist = ref(false);
const cData = computed(() => {
  const newData: any = {};
  Object.keys(props.data || {}).forEach((key: string) => {
    // 如果key不以addFieldPrefix为前辍，则自动追加
    if (key.startsWith(props.addFieldPrefix)) {
      newData[key] = props.data[key];
    } else {
      newData[props.addFieldPrefix + key] = props.data[key];
    }
  });
  return newData;
});
watch(
  () => props.tableName,
  () => {
    tableNotExist.value = false;
    schemaStore.requestData(props.tableName).catch(() => {
      tableNotExist.value = true;
    });
  },
);
onMounted(() => {
  tableNotExist.value = false;
  schemaStore.requestData(props.tableName).catch(() => {
    tableNotExist.value = true;
  });
});
defineExpose({
  getForm() {
    return markRaw(formObj.value?.form);
  },
  getFormApi() {
    return formObj.value?.api;
  },
});
const spinning = computed(() => {
  if (tableNotExist.value) {
    return false;
  }
  return Object.keys(schema.value).length === 0;
});
</script>
<template>
  <div v-if="tableNotExist" class="table-not-exist">
    <Alert type="error" message="表单不存在！" show-icon>
      <template #description>
        <Space size="small" :split="true" direction="vertical">
          <Tag> 请检查流程设计是否正确！ </Tag>
          <Tag>
            可通过流程设计行操作“设计”（右键->实例启动表单）修改流程属性（注：只有配置为元数据表单才可在线设计）
          </Tag>
          <Tag>
            如果为开发表单，可参考views/wf/process-define/wf-form/leave-wf-form.vue，增加**wf-form.vue文件
          </Tag>
          <Tag>如果为元数据表单，可通过在线开发->数据模型管理进行在线设计</Tag>
        </Space>
      </template>
    </Alert>
  </div>
  <Spin :spinning="spinning" v-else>
    <component v-if="view" :is="markRaw(formObj?.detailForm)" />
    <Spin v-else :spinning="spinning">
      <component :is="markRaw(formObj?.form)" />
    </Spin>
  </Spin>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
