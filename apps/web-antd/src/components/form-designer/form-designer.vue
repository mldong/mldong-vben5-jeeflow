<script setup lang="ts">
import { computed, markRaw, nextTick, onMounted, ref, watch } from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { usePreferences } from '@vben/preferences';

import {
  Button,
  Card,
  Collapse,
  CollapsePanel,
  Input,
  TabPane,
  Tabs,
  Tooltip,
} from 'ant-design-vue';
import Sortable from 'sortablejs';

import { Icon } from '#/components/icon';
import { schemaToFormOptionsAll } from '#/store/schema';
import { componentSelectGroups } from '#/views/dev/schema-field/data';

import ComponentProps from './components/component-props.vue';
import ControlProps from './components/control-props.vue';
import FormProps from './components/form-props.vue';
import ImportJson from './components/import-json.vue';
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
const PreviewFormRef = ref();
const ImportJsonRef = ref();
const searchText = ref('');
const isFullscreen = ref(false);

// ==================== 主题适配 ====================
const { isDark } = usePreferences();

// 设置设计器背景色
onMounted(() => {
  document.documentElement.style.setProperty(
    '--m-designer-bg',
    isDark.value ? '220deg 13.06% 9%' : '#fff',
  );
});

// 监听主题变化
watch(isDark, (val) => {
  document.documentElement.style.setProperty(
    '--m-designer-bg',
    val ? '220deg 13.06% 9%' : '#fff',
  );
});

// ==================== 拖拽状态 ====================
const isDragging = ref(false); // SortableJS 是否正在拖拽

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

// 表信息计算属性
const tableInfo = computed(() => ({
  tableName: props.record?.tableName || '-',
  remark: props.record?.remark || '-',
}));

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

// ==================== 拖拽处理 ====================

// 开始拖拽左侧控件
const handleDragStart = (e: DragEvent, item: any) => {
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'copy';
    e.dataTransfer.setData('componentType', item.value);
    e.dataTransfer.setData('componentLabel', item.label);
  }
};

// 拖拽悬停在设计区域
const handleDragOver = (e: DragEvent) => {
  e.preventDefault();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy';
  }
  const dropZone = e.currentTarget as HTMLElement;
  const targetIndex = calculateDropIndex(e, dropZone);
  updateDropIndicator(dropZone, targetIndex);
};

// 根据鼠标位置计算插入索引
const calculateDropIndex = (e: DragEvent, dropZone: HTMLElement) => {
  const rows = [...dropZone.querySelectorAll('.m-drag-row')] as HTMLElement[];
  if (rows.length === 0) return 0;

  const mouseY = e.clientY;
  let insertIndex = rows.length; // 默认插入到最后

  for (const [i, row_] of rows.entries()) {
    const row = row_!;
    const rect = row.getBoundingClientRect();
    const midY = rect.top + rect.height / 2;

    if (mouseY < midY) {
      insertIndex = i;
      break;
    }
  }

  return insertIndex;
};

// 更新放置指示器样式
const updateDropIndicator = (dropZone: HTMLElement, targetIndex: number) => {
  // 移除所有现有的指示器
  dropZone.querySelectorAll('.drop-indicator').forEach((el) => el.remove());

  if (targetIndex < 0) return;

  const rows = [...dropZone.querySelectorAll('.m-drag-row')] as HTMLElement[];
  const indicator = document.createElement('div');
  indicator.className = 'drop-indicator';

  if (rows.length === 0) {
    // 空状态，在 dropZone 开头插入
    dropZone.insertBefore(indicator, dropZone.firstChild);
  } else if (targetIndex >= rows.length) {
    // 插入到最后一行之后
    dropZone.insertBefore(indicator, rows[rows.length - 1]!.nextSibling);
  } else {
    // 插入到指定行之前
    dropZone.insertBefore(indicator, rows[targetIndex]!);
  }
};

// 离开设计区域
const handleDragLeave = (e: DragEvent) => {
  const relatedTarget = e.relatedTarget as HTMLElement | null;
  const dropZone = e.currentTarget as HTMLElement;
  if (!relatedTarget || !dropZone.contains(relatedTarget)) {
    dropZone.querySelectorAll('.drop-indicator').forEach((el) => el.remove());
  }
};

// 在设计区域释放（新增字段）
const handleDropOnForm = (e: DragEvent) => {
  e.preventDefault();
  const dropZone = e.currentTarget as HTMLElement;
  const componentType = e.dataTransfer?.getData('componentType');
  const componentLabel = e.dataTransfer?.getData('componentLabel') ?? '';
  if (componentType) {
    const insertIndex = calculateDropIndex(e, dropZone);
    addFieldToForm(componentType, componentLabel, insertIndex);
  }
  dropZone.querySelectorAll('.drop-indicator').forEach((el) => el.remove());
};

// 左侧拖拽结束
const handleLeftDragEnd = () => {
  document.querySelectorAll('.drop-indicator').forEach((el) => el.remove());
};

// 添加字段到设计区域
const addFieldToForm = (
  componentType: string,
  componentLabel: string,
  insertIndex: number = -1,
) => {
  const columns = props.record?.columns || [];
  // 确定插入位置：如果有 dropIndicator，使用指示器位置；否则使用当前选中位置或末尾
  const targetIndex = insertIndex >= 0 ? insertIndex : columns.length;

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

  // 初始化组件专属 ext 默认值
  const item = componentSelectGroups
    .flatMap((g) => g.items)
    .find((i) => i.value === componentType);
  if (item?.props) {
    item.props.forEach((prop: any) => {
      if (
        prop.defaultValue !== undefined &&
        prop.fieldName?.startsWith('ext.')
      ) {
        const extKey = prop.fieldName.slice(4);
        ext[extKey] = prop.defaultValue;
      }
    });
  }

  columns.splice(targetIndex, 0, {
    fieldName: `${componentType}_${columns.length}`,
    remark: `${componentLabel}_${columns.length}`,
    component: componentType,
    schemaId: props.record.id,
    ext,
  });

  emits('update:record', { ...props.record, columns });
  currentIndex.value = targetIndex;
};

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
    ? filteredGroups.value.map((g: any) => g.label)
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
  const dataSource = [...props.record.columns];
  const rowIndex = Number(this.dataset.index);
  dataSource.splice(rowIndex, 1);
  emits('update:record', {
    ...props.record,
    columns: dataSource,
  });
  // 更新选中状态
  if (dataSource.length === 0) {
    currentIndex.value = -1;
  } else if (rowIndex < currentIndex.value) {
    currentIndex.value = currentIndex.value - 1;
  } else if (rowIndex === currentIndex.value) {
    currentIndex.value = Math.min(rowIndex, dataSource.length - 1);
  }
  // 立即更新 UI
  nextTick(() => {
    const domElement = formDesignerRef.value?.querySelector('.m-drag-wrap');
    if (domElement) {
      initOpDom(domElement, currentIndex.value);
    }
  });
};

// SortableJS 拖拽排序结束
const handleSortableEnd = (e: any) => {
  const dataSource = [...props.record.columns];
  const [removed] = dataSource.splice(e.oldIndex, 1);
  dataSource.splice(e.newIndex, 0, removed);
  emits('update:record', {
    ...props.record,
    columns: dataSource,
  });
  currentIndex.value = e.newIndex;
  // 立即更新 UI
  nextTick(() => {
    const domElement = formDesignerRef.value?.querySelector('.m-drag-wrap');
    if (domElement) {
      initOpDom(domElement, e.newIndex);
    }
  });
};

const initOpDom = (dom: any, selectedIndex: number) => {
  dom.querySelectorAll('.m-drag-row').forEach((item: any, index: number) => {
    // 添加拖拽手柄
    if (!item.querySelector('.m-drag-handle')) {
      const handle = document.createElement('div');
      handle.className = 'm-drag-handle';
      handle.innerHTML =
        '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M8 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm8-16a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm0 8a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>';
      handle.title = $t('dev.designer.dragSort');
      item.insertBefore(handle, item.firstChild);
    }
    // 添加删除按钮
    let removeBtn = item.querySelector('.m-drag-row-remove');
    if (!removeBtn) {
      removeBtn = document.createElement('div');
      removeBtn.className = 'm-drag-row-remove';
      removeBtn.innerHTML = '×';
      removeBtn.title = $t('common.delete');
      removeBtn.addEventListener('click', handleRemove);
      item.append(removeBtn);
    }
    removeBtn.dataset.index = `${index}`;
    // 点击行选中
    let clickHandler = item.querySelector('.m-drag-row-click-handler');
    if (!clickHandler) {
      clickHandler = document.createElement('div');
      clickHandler.className = 'm-drag-row-click-handler';
      clickHandler.style.cssText =
        'position: absolute; top: 0; left: 32px; right: 32px; bottom: 0; cursor: pointer; z-index: 0;';
      clickHandler.addEventListener('click', handleRowClick);
      item.append(clickHandler);
    }
    clickHandler.dataset.index = `${index}`;
    // 更新选中状态
    if (selectedIndex === index) {
      item.classList.add('m-drag-row-active');
      removeBtn?.classList.add('m-drag-row-remove-selected');
    } else {
      item.classList.remove('m-drag-row-active');
      removeBtn?.classList.remove('m-drag-row-remove-selected');
    }
  });
};

// 点击行选中（使用事件委托，避免闭包问题）
const handleRowClick = (e: Event) => {
  if (isDragging.value) {
    return;
  }
  e.stopPropagation();
  const target = e.currentTarget as HTMLElement;
  const rowIndex = Number(target.dataset.index);
  currentIndex.value = rowIndex;
  if (tabActiveKey.value === 'formProps') {
    tabActiveKey.value = 'controlProps';
  }
  // 立即更新 UI
  const domElement = formDesignerRef.value?.querySelector('.m-drag-wrap');
  if (domElement) {
    initOpDom(domElement, rowIndex);
  }
};

const initSortable = () => {
  const dom = formDesignerRef.value.querySelector('.m-drag-wrap');
  if (dom) {
    if (sortableRef.value) {
      sortableRef.value.destroy();
    }
    sortableRef.value = new Sortable(dom, {
      animation: 150,
      chosenClass: 'm-drag-chosen',
      ghostClass: 'm-drag-ghost',
      dragClass: 'm-drag-dragging',
      onStart() {
        isDragging.value = true;
      },
      onEnd(e: any) {
        isDragging.value = false;
        handleSortableEnd(e);
      },
    });
    initOpDom(dom, currentIndex.value);
  } else {
    setTimeout(() => {
      initSortable();
    }, 100);
  }
};

const handleAdd = (item: any) => {
  const columns = [...(props.record?.columns || [])];
  // 计算插入位置：选中项之后，或末尾
  const insertIndex =
    currentIndex.value >= 0 && currentIndex.value < columns.length
      ? currentIndex.value + 1
      : columns.length;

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
  columns.splice(insertIndex, 0, {
    fieldName: `${item.value}_${columns.length}`,
    remark: `${item.label}_${columns.length}`,
    component: item.value,
    schemaId: props.record.id,
    ext,
  });
  emits('update:record', { ...props.record, columns });
  // 新增后，选中新增的项
  currentIndex.value = insertIndex;
};

/**
 * 清洗 ext 配置：过滤掉不属于当前组件的配置项
 * 保留规则：
 * 1. 不包含下划线的 key（如 addHide、editDisabled、required）
 * 2. 以当前组件名开头的 key（如 Input_password、Select_options）
 * 过滤规则：
 * 3. 以其他组件名开头的 key（如 Select_dataType、ApiDict_isBtn）
 */
const cleanSchema = (record: any) => {
  const result = { ...record };
  if (result.columns && Array.isArray(result.columns)) {
    result.columns = result.columns.map((col: any) => {
      const cleanedExt: Record<string, any> = {};
      const componentName = col.component || '';

      if (col.ext && typeof col.ext === 'object') {
        for (const [key, value] of Object.entries(col.ext)) {
          // 规则1：不包含下划线的 key，保留
          if (!key.includes('_')) {
            cleanedExt[key] = value;
            continue;
          }

          // 规则2：以当前组件名开头的 key，保留
          if (componentName && key.startsWith(`${componentName}_`)) {
            cleanedExt[key] = value;
            continue;
          }

          // 规则3：以其他组件名开头的 key，过滤
          // 不做任何处理
        }
      }

      return { ...col, ext: cleanedExt };
    });
  }
  return result;
};

const handleSave = () => {
  const cleanedRecord = cleanSchema(props.record);
  emits('save', cleanedRecord);
};

// ==================== 预览模式 ====================
const handlePreview = () => {
  PreviewFormRef.value.setData({ record: mRecord.value });
  PreviewFormRef.value.open();
};

// ==================== 导入 JSON ====================
const handleImportJson = () => {
  ImportJsonRef.value.open();
};

const handleImportConfirm = (jsonData: any) => {
  // 合并导入的数据
  const newColumns = (jsonData.columns || []).map((col: any) => {
    // 确保 ext 存在
    const ext = col.ext || {};
    // 补充默认值
    if (ext.addHide === undefined) ext.addHide = 0;
    if (ext.editHide === undefined) ext.editHide = 0;
    if (ext.viewHide === undefined) ext.viewHide = 0;
    if (ext.listHide === undefined) ext.listHide = 0;
    if (ext.required === undefined) ext.required = 0;
    if (ext.search === undefined) ext.search = 0;
    if (ext.span === undefined) ext.span = 12;

    return {
      ...col,
      schemaId: props.record.id,
      ext,
    };
  });

  emits('update:record', {
    ...props.record,
    columns: newColumns,
  });
  currentIndex.value = -1;
};

// ==================== 全屏切换 ====================
const handleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
};
</script>
<template>
  <div
    ref="formDesignerRef"
    class="m-form-designer flex h-full w-full"
    :class="[
      { 'm-form-designer-fullscreen': isFullscreen },
      isDark ? 'is-dark-mode' : '',
    ]"
  >
    <div
      class="flex h-full w-[340px] flex-col overflow-hidden"
      style="background-color: var(--m-designer-bg)"
    >
      <div class="mb-2 flex-shrink-0">
        <Input
          v-model:value="searchText"
          :placeholder="$t('dev.designer.searchControls')"
          allow-clear
        >
          <template #prefix>
            <Icon icon="ant-design:search-outlined" />
          </template>
        </Input>
      </div>
      <div class="m-custom-scrollbar flex-1 overflow-y-auto">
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
                draggable="true"
                @click="handleAdd(item)"
                @dragstart="handleDragStart($event, item)"
                @dragend="handleLeftDragEnd"
              >
                <div
                  class="flex cursor-pointer items-center justify-start divide-gray-400 border-2 border-solid pb-[4px] pl-2 pr-2 pt-[4px] hover:border-blue-400 hover:bg-blue-50 dark:border-[#434343] dark:hover:border-blue-400"
                >
                  <Icon :icon="item.icon || 'ant-design:appstore-outlined'" />
                  <span class="ml-2">{{ item.label }}</span>
                </div>
              </div>
            </div>
          </CollapsePanel>
        </Collapse>
      </div>
    </div>
    <div class="h-full flex-1 overflow-hidden pl-2 pr-2">
      <Card class="form-design-area h-full">
        <template #title>
          <Tooltip
            placement="bottomLeft"
            :overlay-style="{ maxWidth: '400px' }"
          >
            <template #title>
              <div class="py-1">
                <div class="mb-2 flex items-center gap-2 text-sm">
                  <Icon
                    icon="ant-design:database-outlined"
                    class="text-gray-400"
                  />
                  <span class="font-medium">{{
                    $t('dev.designer.tableName')
                  }}</span>
                  <span>{{ tableInfo.tableName }}</span>
                </div>
                <div class="flex items-center gap-2 text-sm">
                  <Icon
                    icon="ant-design:file-text-outlined"
                    class="text-gray-400"
                  />
                  <span class="font-medium">{{
                    $t('dev.designer.tableRemark')
                  }}</span>
                  <span>{{ tableInfo.remark }}</span>
                </div>
              </div>
            </template>
            <span
              class="cursor-help border-b border-dashed border-gray-400 text-base font-medium"
            >
              {{ $t('dev.designer.designArea') }}
            </span>
          </Tooltip>
        </template>
        <template #extra>
          <Button size="small" @click="handleFullscreen">
            <Icon
              :icon="
                isFullscreen
                  ? 'ant-design:fullscreen-exit-outlined'
                  : 'ant-design:fullscreen-outlined'
              "
            />
            {{
              isFullscreen
                ? $t('dev.designer.exitFullscreen')
                : $t('dev.designer.fullscreen')
            }}
          </Button>
          <Button size="small" class="ml-2" @click="handleImportJson">
            <Icon icon="ant-design:upload-outlined" />
            {{ $t('dev.designer.importJson') }}
          </Button>
          <Button size="small" class="ml-2" @click="handlePreview">
            <Icon icon="ant-design:eye-outlined" />
            {{ $t('dev.designer.dialogPreview') }}
          </Button>
          <Button type="primary" class="ml-2" size="small" @click="handleSave">
            <Icon icon="ant-design:save-outlined" />
            {{ $t('dev.designer.save') }}
          </Button>
        </template>
        <div
          class="design-drop-zone h-full min-h-[200px] overflow-y-auto"
          :style="{ '--fd-drop-hint': $t('dev.designer.dropHint') }"
          @dragover="handleDragOver"
          @dragleave="handleDragLeave"
          @drop="handleDropOnForm"
        >
          <component :is="markRaw(Form)" />
        </div>
      </Card>
    </div>
    <div
      class="m-form-designer-tabs h-full w-[340px] overflow-hidden"
      style="background-color: var(--m-designer-bg)"
    >
      <Tabs
        v-model:active-key="tabActiveKey"
        class="h-full"
        :destroy-inactive-tab-pane="false"
      >
        <TabPane key="formProps" :tab="$t('dev.designer.formProps')">
          <FormProps v-model:value="mRecord" />
        </TabPane>
        <TabPane key="controlProps" :tab="$t('dev.designer.controlProps')">
          <ControlProps v-model:value="mRecord" :current-index="currentIndex" />
        </TabPane>
        <TabPane key="componentProps" :tab="$t('dev.designer.componentProps')">
          <ComponentProps
            v-model:value="mRecord"
            :current-index="currentIndex"
          />
        </TabPane>
      </Tabs>
    </div>
    <PreviewForm ref="PreviewFormRef" />
    <ImportJson ref="ImportJsonRef" @confirm="handleImportConfirm" />
  </div>
</template>
<style lang="less">
.m-form-designer {
  // 设计区域内部的下层不越过本节点参与排序，否则绝对定位元素会浮到 teleport 到 body 的抽屉/弹层之上
  isolation: isolate;

  :deep(.ant-collapse-content-box) {
    padding: 2px;
  }
  .m-drag-row {
    border-top: 6px solid white;
    padding-top: 6px;
    position: relative;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: all 0.2s ease;

    &:hover {
      background: var(--m-designer-row-hover, #f5f5f5);
    }

    // 拖拽手柄
    .m-drag-handle {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 20px;
      height: 20px;
      color: var(--m-designer-handle-color, #999);
      cursor: grab;
      flex-shrink: 0;
      border-radius: 2px;
      transition: all 0.2s ease;

      &:hover {
        color: var(--m-designer-handle-hover-color, #1890ff);
        background: rgba(24, 144, 255, 0.1);
      }

      &:active {
        cursor: grabbing;
      }
    }

    // 删除按钮
    .m-drag-row-remove {
      width: 20px;
      height: 20px;
      position: absolute;
      right: 4px;
      top: -3px;
      display: none;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      color: var(--m-designer-remove-color, #999);
      font-size: 18px;
      font-weight: bold;
      // 只须压过 .m-drag-row-click-handler(z-index:0)；根节点已 isolation，别用大数外溢到抽屉/弹层之上
      z-index: 10;
      border-radius: 2px;
      transition: all 0.2s ease;

      &:hover {
        color: var(--m-designer-remove-hover-color, #ff4d4f);
        background: rgba(255, 77, 79, 0.1);
      }
    }
    .m-drag-row-remove-selected {
      display: flex;
    }

    // 选中状态
    &.m-drag-row-active {
      border-top-color: var(--m-designer-active-border, #1890ff);
      background: var(--m-designer-active-bg, #e6f7ff);
      box-shadow: 0 2px 8px
        var(--m-designer-active-shadow, rgba(24, 144, 255, 0.2));
    }
  }

  // 暗黑模式适配
  &.is-dark-mode {
    .m-drag-row {
      border-top-color: #2a2a2a !important;
      background: #1f1f1f !important;

      &:hover {
        background: #2a2a2a !important;
      }

      &.m-drag-row-active {
        border-top-color: #177ddc !important;
        background: #003a70 !important;
        box-shadow: 0 2px 8px rgba(23, 125, 220, 0.4) !important;
      }
    }
  }
  .m-drag-ghost {
    opacity: 0.4;
    background: #e6f7ff;
    border: 2px dashed #1890ff;
  }
  .m-drag-dragging {
    opacity: 0.6;
  }

  // 左侧控件拖拽样式
  :deep(.component-item) {
    cursor: grab;
    &:active {
      cursor: grabbing;
    }
  }

  // 设计区域拖拽样式
  .form-design-area {
    display: flex;
    flex-direction: column;

    .ant-card-body {
      flex: 1;
      overflow: hidden;
      padding: 12px;
    }
  }

  .design-drop-zone {
    transition: all 0.2s ease;

    // 空状态提示（文案经模板 --fd-drop-hint 注入，CSS content 无法直接走 $t）
    &:empty::before {
      content: var(--fd-drop-hint, '从左侧拖拽控件到这里，或点击添加');
      display: flex;
      align-items: center;
      justify-content: center;
      height: 180px;
      color: var(--m-designer-empty-color, #999);
      font-size: 14px;
      border: 2px dashed var(--m-designer-empty-border, #d9d9d9);
      border-radius: 4px;
      background: var(--m-designer-empty-bg, #fafafa);
    }

    // 拖拽悬停时
    &.drag-over {
      background: var(--m-designer-drop-hover-bg, #e6f7ff);
      border-color: var(--m-designer-drop-hover-border, #1890ff);
    }
  }

  // SortableJS 拖拽占位符
  .sortable-ghost {
    opacity: 0.4;
    background: #e6f7ff !important;
  }

  .sortable-chosen {
    background: #f0f9ff;
  }

  .sortable-drag {
    opacity: 0.8;
    background: #fff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  // 左侧拖拽放置指示器
  .drop-indicator {
    height: 4px;
    background: linear-gradient(
      90deg,
      var(--m-designer-indicator-color, #1890ff),
      var(--m-designer-indicator-color-end, #40a9ff),
      var(--m-designer-indicator-color, #1890ff)
    );
    border-radius: 2px;
    margin: 4px 0;
    animation: drop-pulse 0.6s ease-in-out infinite;
  }

  @keyframes drop-pulse {
    0%,
    100% {
      opacity: 0.6;
      transform: scaleX(0.95);
    }
    50% {
      opacity: 1;
      transform: scaleX(1);
    }
  }

  // 右侧 Tabs 独立滚动
  .m-form-designer-tabs {
    .ant-tabs {
      height: 100%;
      display: flex;
      flex-direction: column;

      .ant-tabs-content-holder {
        flex: 1;
        overflow-y: auto;
      }
    }
  }

  // 滚动条美化
  .m-custom-scrollbar,
  .design-drop-zone,
  .m-form-designer-tabs .ant-tabs-content-holder {
    &::-webkit-scrollbar {
      width: 4px;
      height: 4px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: rgba(0, 0, 0, 0.1);
      border-radius: 2px;
      transition: background 0.3s;
    }

    &::-webkit-scrollbar-corner {
      background: transparent;
    }

    &:hover::-webkit-scrollbar-thumb {
      background: var(--m-designer-scrollbar-thumb-hover, rgba(0, 0, 0, 0.3));
    }
  }

  // 暗黑模式样式变量
  &.is-dark-mode {
    --m-designer-handle-color: #666;
    --m-designer-handle-hover-color: #40a9ff;
    --m-designer-remove-color: #666;
    --m-designer-remove-hover-color: #ff7875;
    --m-designer-empty-color: #666;
    --m-designer-empty-border: #434343;
    --m-designer-empty-bg: #1f1f1f;
    --m-designer-drop-hover-bg: rgba(64, 169, 255, 0.15);
    --m-designer-drop-hover-border: #40a9ff;
    --m-designer-indicator-color: #40a9ff;
    --m-designer-indicator-color-end: #69c0ff;
    --m-designer-scrollbar-thumb-hover: rgba(255, 255, 255, 0.3);
  }
}

// 全屏模式样式
.m-form-designer-fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  width: 100vw;
  height: 100vh;
  max-width: none;
  margin: 0;
  padding: 8px;
  background-color: #fff;
  overflow: hidden;
}
</style>
<style lang="less">
// 全局样式：全屏时 Select 下拉菜单使用更高 z-index
.m-form-designer-fullscreen .ant-select-dropdown {
  position: fixed !important;
  z-index: 1000 !important;
}
</style>
<style scoped lang="less">
@import '#/assets/styles/common-form.less';
</style>
