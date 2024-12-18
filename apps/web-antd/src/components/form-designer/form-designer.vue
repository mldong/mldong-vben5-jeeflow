<script setup lang="ts">
import { computed, markRaw, nextTick, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import { Card, Collapse, CollapsePanel, TabPane, Tabs } from 'ant-design-vue';
import Sortable from 'sortablejs';

import { Icon } from '#/components/icon';
import { schemaToFormOptions } from '#/store/schema';
import { componentData } from '#/views/dev/schema-field/data';

import ComponentProps from './components/component-props.vue';
import ControlProps from './components/control-props.vue';
import FormProps from './components/form-props.vue';

const props = defineProps({
  record: {
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:record']);
const formDesignerRef = ref();
const sortableRef = ref();
const currentIndex = ref(-1);
const tabActiveKey = ref('formProps');
const activeKey = ref('base');
const domRef = ref();
const schema = computed({
  get() {
    const res = schemaToFormOptions(props.record);
    if (res.commonConfig) {
      res.commonConfig.formFieldProps = {
        validateOnBlur: false,
      };
    }
    return res;
  },
  set(_val: any) {},
});
const mRecord = computed({
  get() {
    return props.record;
  },
  set(val: any) {
    emits('update:record', val);
  },
});
const currentRow = computed({
  get() {
    if (props.record?.columns) {
      return props.record.columns[currentIndex.value];
    }
    return {};
  },
  set(_val: any) {},
});
// 删除事件处理
const handleRemove = function (this: any) {
  const dataSource = props.record.columns;
  const rowIndex = Number(this.dataset.index);
  const res = dataSource.filter(
    (_item: any, index: number) => index !== rowIndex,
  );
  emits('update:record', {
    ...props.record,
    columns: res,
  });
  currentIndex.value = res.length - 1;
};

// 拖拽结束事件处理
const handleDragEnd = (e: any) => {
  let dataSource = props.record.columns;
  // 交换位置
  // 1. 先从数组中移除旧行位置的元素
  const [removed] = dataSource.splice(e.oldIndex, 1);
  // 2. 然后将移除的元素插入到新行位置
  dataSource.splice(e.newIndex, 0, removed);
  dataSource = [...dataSource];
  emits('update:record', {
    ...props.record,
    columns: dataSource,
  });
  currentIndex.value = e.newIndex;
};
const initOpDom = (dom: any, currentIndex: number) => {
  dom.querySelectorAll('.m-drag-row').forEach((item: any, index: number) => {
    // 不存在删除节点，则创建
    if (!item.querySelector('.m-drag-row-remove')) {
      const div = document.createElement('div');
      div.className = 'm-drag-row-remove';
      div.innerHTML = '删除';
      div.dataset.index = `${index}`;
      div.addEventListener('click', handleRemove);
      item.append(div);
    }
    if (currentIndex === index) {
      item.style = 'border-top: 6px solid #1890ff;';
      item
        .querySelector('.m-drag-row-remove')
        ?.classList.add('m-drag-row-remove-selected');
    } else {
      item.style = '';
      item
        .querySelector('.m-drag-row-remove')
        ?.classList.remove('m-drag-row-remove-selected');
    }
  });
};
const bindSortable = () => {
  const dom = formDesignerRef.value.querySelector('.m-drag-wrap');
  if (dom) {
    if (sortableRef.value) {
      sortableRef.value.destroy();
    }
    sortableRef.value = new Sortable(dom, {
      handle: '.m-drag-row',
      onChoose(e: any) {
        currentIndex.value = e.oldIndex;
        tabActiveKey.value = 'controlProps';
        initOpDom(dom, currentIndex.value);
      },
      onEnd(e: any) {
        handleDragEnd(e);
      },
    });
    domRef.value = dom;
    initOpDom(dom, currentIndex.value);
  } else {
    setTimeout(() => {
      bindSortable();
    }, 100);
  }
};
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
watch(
  () => schema.value,
  (n) => {
    if (Object.keys(n || {}).length > 0) {
      nextTick(() => {
        bindSortable();
      });
    }
  },
  {
    deep: true,
  },
);
const handleAdd = (item: any) => {
  const res = {
    ...props.record,
    columns: [
      ...props.record.columns,
      {
        fieldCamelName: `${item.value}_${props.record.columns.length}`,
        remark: `${item.label}_${props.record.columns.length}`,
        component: item.value,
        ext: {},
      },
    ],
  };
  emits('update:record', res);
};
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
              @click="handleAdd(item)"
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
    <div class="flex-1 pl-2 pr-2">
      <Card title="拖拽区域">
        <component :is="markRaw(formObj?.form)" />
      </Card>
    </div>
    <div class="w-[280px]">
      <Tabs v-model:active-key="tabActiveKey">
        <TabPane key="formProps" tab="表单属性">
          <FormProps v-model:value="mRecord" />
        </TabPane>
        <TabPane key="controlProps" tab="控件属性">
          <ControlProps v-model:value="currentRow" />
        </TabPane>
        <TabPane key="componentProps" tab="组件属性">
          <ComponentProps v-model:value="currentRow" />
        </TabPane>
      </Tabs>
    </div>
  </div>
</template>
<style lang="less">
.m-form-designer {
  :deep(.ant-collapse-content-box) {
    padding: 2px;
  }
  .m-drag-row {
    border-top: 6px solid white;
    padding-top: 6px;
    position: relative;

    .m-drag-row-remove {
      width: 64px;
      height: 24px;
      top: 0;
      right: 0;
      position: absolute;
      background-color: #1890ff;
      display: none;
      justify-content: center;
      cursor: pointer;
      color: white;
    }
    .m-drag-row-remove-selected {
      display: flex;
    }
  }
  .m-drag-row-selected {
    border-top: 6px solid #1890ff;
  }
}
</style>
