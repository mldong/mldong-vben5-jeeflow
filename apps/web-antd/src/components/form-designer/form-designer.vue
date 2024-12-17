<script setup lang="ts">
import { computed, markRaw, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Collapse, CollapsePanel } from 'ant-design-vue';
import Sortable from 'sortablejs';

import { Icon } from '#/components/icon';
import { useSchemaStore } from '#/store/schema';
import { componentData } from '#/views/dev/schema-field/data';

const props = defineProps({
  record: {
    type: Object,
    default: () => ({}),
  },
});
const formDesignerRef = ref();
const sortableRef = ref();
const schemaStore = useSchemaStore();
const schema = computed(() => {
  return schemaStore.getSchema(props.record?.tableName);
});
watch(
  () => props.record,
  () => {
    schemaStore.requestData(props.record?.tableName);
  },
  {
    deep: true,
  },
);
const bindSortable = () => {
  const dom = formDesignerRef.value.querySelector('.grid-cols-12');
  if (dom) {
    sortableRef.value = new Sortable(dom, {
      handle: '.flex-row',
      ghostClass: 'sortable-ghost', // drop placeholder的css类名
      chosenClass: 'sortable-chosen', // 被选中项的css 类名
      dragClass: 'sortable-drag', // 正在被拖拽中的css类名
    });
    dom.querySelectorAll('.flex-row').forEach((item: any) => {
      item.addEventListener('click', () => {
        dom.querySelectorAll('.flex-row').forEach((item: any) => {
          item.classList.remove('flex-row-selected');
        });
        item.classList.add('flex-row-selected');
      });
    });
  } else {
    setTimeout(() => {
      bindSortable();
    }, 100);
  }
};
onMounted(() => {
  schemaStore.requestData(props.record?.tableName);
  bindSortable();
});

const formObj = computed(() => {
  const [Form, api] = useVbenForm({
    showDefaultActions: false,
    ...schema.value,
  });
  return {
    form: Form,
    api,
  };
});
const activeKey = ref('base');
</script>
<template>
  <div ref="formDesignerRef" class="m-form-designer flex w-full">
    <div class="w-[270px]">
      <Collapse v-model:active-key="activeKey">
        <CollapsePanel key="base" header="基础控件">
          <div class="grid grid-cols-2 gap-1">
            <div
              v-for="item in componentData"
              :key="item.value"
              class="col-span-1"
            >
              <div
                class="flex cursor-pointer items-center justify-start divide-gray-400 border-2 border-solid pb-[4px] pl-2 pr-2 pt-[4px]"
              >
                <Icon icon="ant-design:appstore-outlined" />
                <span class="ml-2">{{ item.label }}</span>
              </div>
            </div>
          </div>
        </CollapsePanel>
      </Collapse>
    </div>
    <div class="flex-1">
      <component :is="markRaw(formObj?.form)" />
    </div>
    <div class="w-[280px]">属性面板</div>
  </div>
</template>
<style lang="less" scoped>
.m-form-designer {
  :deep(.ant-collapse-content-box) {
    padding: 2px;
  }
  // :deep(.sortable-ghost) {
  //   border: 3px solid #4eff18;
  // }
  :deep(.sortable-chosen) {
    border: 1px solid #1890ff;
  }
  :deep(.flex-row) {
    border: 1px solid white;
  }
  :deep(.flex-row-selected) {
    border: 1px solid #1890ff;
  }
  // :deep(.sortable-drag) {
  //   border: 3px solid #1890ff;
  // }
}
</style>
