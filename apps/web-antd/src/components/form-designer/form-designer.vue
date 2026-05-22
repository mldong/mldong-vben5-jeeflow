<script setup lang="ts">
import { computed, markRaw, nextTick, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';

import {
  Button,
  Card,
  Collapse,
  CollapsePanel,
  Input,
  TabPane,
  Tabs,
} from 'ant-design-vue';
import Sortable from 'sortablejs';

import { Icon } from '#/components/icon';
import { schemaToFormOptionsAll } from '#/store/schema';
import { componentSelectGroups } from '#/views/dev/schema-field/data';

import ComponentProps from './components/component-props.vue';
import ControlProps from './components/control-props.vue';
import FormProps from './components/form-props.vue';
import PreviewForm from './components/preview-form.vue';

const props = defineProps({
  record: {
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:record', 'save']);
const formDesignerRef = ref();
const sortableRef = ref();
const currentIndex = ref(-1);
const tabActiveKey = ref('formProps');
const activeKey = ref(componentSelectGroups.slice(0, 3).map((g) => g.label));
const domRef = ref();
const PreviewFormRef = ref();
const searchText = ref('');

// ==================== 单实例优化 ====================
// 在 setup 阶段创建单实例，后续通过 setState 更新，而不是重新创建实例
const [Form, formApi] = useVbenForm({
  showDefaultActions: false,
  wrapperClass: 'md:grid-cols-12 sm:grid-cols-1 m-drag-wrap',
  layout: 'horizontal',
  commonConfig: {
    formItemClass: 'md:col-span-12 sm:col-span-1 pb-4 pt-0 m-drag-row',
    formFieldProps: {
      validateOnBlur: false,
    },
  },
  schema: [],
});

const mRecord = computed({
  get() {
    return props.record;
  },
  set(val: any) {
    emits('update:record', val);
  },
});

// schema 计算属性：将原始 record 转换为 vben5 form-schema
const schema = computed(() => {
  const res = schemaToFormOptionsAll(props.record) as any;
  return res;
});

// ==================== 监听 schema 变化，通过 setState 更新（性能优化核心）====================
watch(
  () => schema.value,
  (newSchema) => {
    if (newSchema && Object.keys(newSchema).length > 0) {
      // 通过 setState 更新，而不是重新创建实例
      formApi.setState({
        layout: newSchema.layout,
        commonConfig: newSchema.commonConfig,
        schema: newSchema.schema,
      });
      nextTick(() => {
        initSortable();
      });
    }
  },
  { deep: true, immediate: true },
);

// ==================== 搜索过滤 ====================
const filteredGroups = computed(() => {
  if (!searchText.value) return componentSelectGroups;
  const keyword = searchText.value.toLowerCase();
  return componentSelectGroups
    .map((g) => ({
      ...g,
      items: g.items.filter(
        (item: any) =>
          item.label.toLowerCase().includes(keyword) ||
          item.value.toLowerCase().includes(keyword),
      ),
    }))
    .filter((g) => g.items.length > 0);
});

// 搜索时自动展开匹配分组
watch(searchText, (val) => {
  activeKey.value = val
    ? filteredGroups.value.map((g) => g.label)
    : componentSelectGroups.slice(0, 3).map((g) => g.label);
});

// ==================== 选中字段自动切 Tab ====================
watch(currentIndex, (val) => {
  if (val >= 0 && tabActiveKey.value === 'formProps') {
    tabActiveKey.value = 'controlProps';
  }
});

// ==================== 拖拽 & 选中 ====================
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
  if (currentIndex.value > 0) {
    currentIndex.value = currentIndex.value - 1;
  }
};

const handleDragEnd = (e: any) => {
  let dataSource = props.record.columns;
  const [removed] = dataSource.splice(e.oldIndex, 1);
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

const initSortable = () => {
  const dom = formDesignerRef.value.querySelector('.m-drag-wrap');
  if (dom) {
    if (sortableRef.value) {
      sortableRef.value.destroy();
    }
    sortableRef.value = new Sortable(dom, {
      handle: '.m-drag-row',
      ghostClass: 'm-drag-ghost',
      dragClass: 'm-drag-dragging',
      animation: 150,
      onChoose(e: any) {
        currentIndex.value = e.oldIndex;
        if (tabActiveKey.value === 'formProps') {
          tabActiveKey.value = 'controlProps';
        }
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
      initSortable();
    }, 100);
  }
};

const handleAdd = (item: any) => {
  const columns = props.record?.columns || [];
  const indexToInsertAfter =
    currentIndex.value === -1 ? columns.length - 1 : currentIndex.value;
  // 基础 ext 字段
  const ext: any = {
    addHide: 0,
    editHide: 0,
    viewHide: 0,
    listHide: 0,
    addDisabled: 0,
    editDisabled: 0,
    required: 0,
    search: 0,
    span: 12,
  };
  // 初始化组件专属 ext 默认值（从 schema-field 的 props defaultValue 提取）
  if (item.props) {
    item.props.forEach((prop: any) => {
      if (
        prop.defaultValue !== undefined &&
        prop.fieldName?.startsWith('ext.')
      ) {
        const extKey = prop.fieldName.slice(4); // 去掉 'ext.' 前缀
        ext[extKey] = prop.defaultValue;
      }
    });
  }
  columns.splice(indexToInsertAfter + 1, 0, {
    fieldName: `${item.value}_${props.record.columns.length}`,
    remark: `${item.label}_${props.record.columns.length}`,
    component: item.value,
    schemaId: props.record.id,
    ext,
  });
  emits('update:record', { ...props.record, columns });
  currentIndex.value = indexToInsertAfter + 1;
};

const handleSave = () => {
  emits('save', mRecord.value);
};

// ==================== 预览模式 ====================
const handlePreview = () => {
  PreviewFormRef.value.setData({ record: mRecord.value });
  PreviewFormRef.value.open();
};
</script>
<template>
  <div ref="formDesignerRef" class="m-form-designer flex w-full">
    <div class="w-[340px]">
      <div class="mb-2">
        <Input v-model:value="searchText" placeholder="搜索控件..." allow-clear>
          <template #prefix>
            <Icon icon="ant-design:search-outlined" />
          </template>
        </Input>
      </div>
      <Collapse v-model:active-key="activeKey">
        <CollapsePanel
          v-for="group in filteredGroups"
          :key="group.label"
          :header="`${group.label} (${group.items.length})`"
        >
          <div class="grid grid-cols-2 gap-1">
            <div
              v-for="item in group.items"
              :key="item.value"
              class="col-span-1"
              @click="handleAdd(item)"
            >
              <div
                class="flex cursor-pointer items-center justify-start divide-gray-400 border-2 border-solid pb-[4px] pl-2 pr-2 pt-[4px]"
              >
                <Icon :icon="item.icon || 'ant-design:appstore-outlined'" />
                <span class="ml-2">{{ item.label }}</span>
              </div>
            </div>
          </div>
        </CollapsePanel>
      </Collapse>
    </div>
    <div class="flex-1 pl-2 pr-2">
      <Card title="设计区域">
        <template #extra>
          <Button size="small" @click="handlePreview">
            <Icon icon="ant-design:fullscreen-outlined" />
            弹窗预览
          </Button>
          <Button type="primary" class="ml-2" size="small" @click="handleSave">
            <Icon icon="ant-design:save-outlined" />
            保存
          </Button>
        </template>
        <component :is="markRaw(Form)" />
      </Card>
    </div>
    <div class="w-[340px]">
      <Tabs v-model:active-key="tabActiveKey">
        <TabPane key="formProps" tab="表单属性">
          <FormProps v-model:value="mRecord" />
        </TabPane>
        <TabPane key="controlProps" tab="控件属性">
          <ControlProps v-model:value="mRecord" :current-index="currentIndex" />
        </TabPane>
        <TabPane key="componentProps" tab="组件属性">
          <ComponentProps
            v-model:value="mRecord"
            :current-index="currentIndex"
          />
        </TabPane>
      </Tabs>
    </div>
    <PreviewForm ref="PreviewFormRef" />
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
      z-index: 9999;
    }
    .m-drag-row-remove-selected {
      display: flex;
    }
  }
  .m-drag-row-selected {
    border-top: 6px solid #1890ff;
  }
  .m-drag-ghost {
    opacity: 0.4;
    background: #e6f7ff;
    border: 2px dashed #1890ff;
  }
  .m-drag-dragging {
    opacity: 0.6;
  }
}
</style>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
