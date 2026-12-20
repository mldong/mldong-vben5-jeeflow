<script lang="ts" setup>
import { computed, markRaw, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Alert, Space, Spin, Tag } from 'ant-design-vue';

import { $t } from '#/locales';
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
  // 模式1：直接传入 schemaData（流程内嵌表单），优先级最高
  if (Object.keys(props.schemaData || {}).length > 0) {
    return schemaToFormOptions(props.schemaData, props.view ? 'view' : 'add');
  }
  // 模式2：通过 tableName 异步获取（传统数据模型）
  if (props.tableName) {
    return schemaToFormOptions(
      schemaStore.cache[props.tableName] || {},
      props.view ? 'view' : 'add',
    );
  }
  // 兜底：返回空配置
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
    // schemaData 模式优先，有 schemaData 时不请求后端
    if (props.tableName && Object.keys(props.schemaData || {}).length === 0) {
      schemaStore.requestData(props.tableName).catch(() => {
        tableNotExist.value = true;
      });
    }
  },
);
onMounted(() => {
  tableNotExist.value = false;
  // schemaData 模式优先，有 schemaData 时不请求后端
  if (props.tableName && Object.keys(props.schemaData || {}).length === 0) {
    schemaStore.requestData(props.tableName).catch(() => {
      tableNotExist.value = true;
    });
  }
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
  // schemaData 模式无需等待后端，直接不转圈
  if (Object.keys(props.schemaData || {}).length > 0) {
    return false;
  }
  return Object.keys(schema.value).length === 0;
});
</script>
<template>
  <div v-if="tableNotExist" class="table-not-exist">
    <Alert
      type="error"
      :message="$t('component.dynamicSchemaForm.notExist')"
      show-icon
    >
      <template #description>
        <Space size="small" :split="true" direction="vertical">
          <Tag> {{ $t('component.dynamicSchemaForm.checkTip') }} </Tag>
          <Tag>
            {{ $t('component.dynamicSchemaForm.metaFormTip') }}
          </Tag>
          <Tag>
            {{ $t('component.dynamicSchemaForm.devFormTip') }}
          </Tag>
          <Tag>{{ $t('component.dynamicSchemaForm.onlineFormTip') }}</Tag>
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
