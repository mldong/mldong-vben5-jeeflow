<script setup lang="ts">
import {
  computed,
  h,
  markRaw,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';

import { useVbenForm } from '@vben/common-ui';
import { $t } from '@vben/locales';
import { usePreferences } from '@vben/preferences';

import {
  Button,
  Card,
  Collapse,
  CollapsePanel,
  Input,
  message,
  Modal,
  TabPane,
  Tabs,
  Tag,
  Tooltip,
} from 'ant-design-vue';
import Sortable from 'sortablejs';

import { onApiError } from '#/api/request';
import { Icon } from '#/components/icon';
import { schemaToFormOptionsAll } from '#/store/schema';
import { componentSelectGroups } from '#/views/dev/schema-field/data';

import ControlProps from './components/control-props.vue';
import FormProps from './components/form-props.vue';
import ImportJson from './components/import-json.vue';
import PreviewForm from './components/preview-form.vue';
import {
  calcDropIndex,
  calcDropIndicator,
  collectFieldApis,
  findConditionConflicts,
  findFieldIssues,
  findUnconditionedDuplicates,
  findValidationIssue,
  hasDisplayCondition,
  matchesKeyword,
  matchFieldApi,
  nextFieldSeq,
} from './utils/form-designer-fields';

const props = defineProps({
  record: {
    type: Object,
    default: () => ({}),
  },
});
const emits = defineEmits(['update:record', 'save']);
const formDesignerRef = ref();
const sortableRef = ref();
let sortableTimer: ReturnType<typeof setTimeout> | undefined;
const currentIndex = ref(-1);
const activeKey = ref(componentSelectGroups.slice(0, 3).map((g) => g.label));
const PreviewFormRef = ref();
const ImportJsonRef = ref();
const searchText = ref('');
const isFullscreen = ref(false);

// ==================== 布局：组件库收起、窄屏工具栏 ====================
const leftCollapsed = ref(false);
const designAreaRef = ref();
const designAreaWidth = ref(0);
const compactToolbar = computed(
  () => designAreaWidth.value > 0 && designAreaWidth.value < 760,
);
let areaObserver: ResizeObserver | undefined;
onMounted(() => {
  const el = designAreaRef.value?.$el as HTMLElement | undefined;
  if (!el) return;
  areaObserver = new ResizeObserver(([entry]) => {
    designAreaWidth.value = entry?.contentRect.width ?? 0;
  });
  areaObserver.observe(el);
});
onBeforeUnmount(() => areaObserver?.disconnect());

const isCanvasEmpty = computed(() => !props.record?.columns?.length);
const shortcutLines = computed(() => [
  ['Ctrl+S', $t('dev.designer.save')],
  [
    'Ctrl+Z / Ctrl+Y',
    `${$t('dev.designer.undo')} / ${$t('dev.designer.redo')}`,
  ],
  ['Ctrl+D', $t('dev.designer.copyField')],
  ['Delete', $t('common.delete')],
  ['↑ / ↓', $t('dev.designer.shortcutSelect')],
  [
    'Alt+↑ / Alt+↓',
    `${$t('dev.designer.moveUp')} / ${$t('dev.designer.moveDown')}`,
  ],
]);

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
    commitRecord(val);
  },
});

// ==================== 编辑历史与未保存状态 ====================
// 设计器自身的修改都经 commitRecord 发出；props.record 的其他变化视为外部加载/保存回填
const HISTORY_LIMIT = 50;
const history = ref<string[]>([]);
const historyIndex = ref(-1);
const savedSnapshot = ref('');
// 撤销/外部回填后通知属性面板重新回显
const panelRevision = ref(0);
let localEdit = false;
let applyingHistory = false;
let pendingSnapshot = false;
let snapshotTimer: ReturnType<typeof setTimeout> | undefined;

const snapshotOf = (record: any) => JSON.stringify(record ?? {});

// ==================== 本地草稿 ====================
// 未保存的修改存在浏览器本地，页面意外关闭后可恢复；不经过后端
const DRAFT_PREFIX = 'mldong:form-designer:draft:';
const draftKey = () =>
  props.record?.id ? `${DRAFT_PREFIX}${props.record.id}` : '';

const syncDraft = () => {
  const key = draftKey();
  if (!key) return;
  try {
    if (isDirty.value) {
      localStorage.setItem(
        key,
        JSON.stringify({
          base: savedSnapshot.value,
          draft: snapshotOf(props.record),
          time: Date.now(),
        }),
      );
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // 存储空间不足或被禁用时放弃草稿，不影响编辑
  }
};

const discardDraft = () => {
  const key = draftKey();
  if (key) localStorage.removeItem(key);
};

const readDraft = (key: string) => {
  try {
    const raw = localStorage.getItem(key);
    const data = raw ? JSON.parse(raw) : null;
    return typeof data?.draft === 'string' ? data : null;
  } catch {
    return null;
  }
};

const offerDraftRestore = (snap: string) => {
  const key = draftKey();
  const data = key ? readDraft(key) : null;
  if (!data) return;
  if (data.draft === snap) {
    localStorage.removeItem(key);
    return;
  }
  const time = new Date(data.time).toLocaleString();
  Modal.confirm({
    title: $t('dev.designer.draftFoundTitle'),
    content:
      data.base === snap
        ? $t('dev.designer.draftFoundContent', { time })
        : $t('dev.designer.draftOutdatedContent', { time }),
    okText: $t('dev.designer.draftRestore'),
    cancelText: $t('dev.designer.draftDiscard'),
    onOk: () => {
      if (draftKey() !== key) return;
      commitRecord(JSON.parse(data.draft));
      currentIndex.value = -1;
    },
    onCancel: () => {
      if (draftKey() === key) localStorage.removeItem(key);
    },
  });
};

function commitRecord(next: any) {
  localEdit = true;
  emits('update:record', next);
}

const flushSnapshot = () => {
  clearTimeout(snapshotTimer);
  snapshotTimer = undefined;
  if (!pendingSnapshot) return;
  pendingSnapshot = false;
  const snap = snapshotOf(props.record);
  syncDraft();
  if (snap === history.value[historyIndex.value]) return;
  const list = history.value.slice(0, historyIndex.value + 1);
  list.push(snap);
  if (list.length > HISTORY_LIMIT) list.shift();
  history.value = list;
  historyIndex.value = list.length - 1;
};

watch(
  () => props.record,
  (val, oldVal) => {
    if (applyingHistory) {
      applyingHistory = false;
      return;
    }
    if (localEdit) {
      localEdit = false;
      // 连续输入合并为一步
      pendingSnapshot = true;
      clearTimeout(snapshotTimer);
      snapshotTimer = setTimeout(flushSnapshot, 400);
      return;
    }
    const snap = snapshotOf(val);
    savedSnapshot.value = snap;
    pendingSnapshot = false;
    clearTimeout(snapshotTimer);
    snapshotTimer = undefined;
    panelRevision.value++;
    // 同一模型的保存回填只刷新当前步，保留撤销记录
    if (val?.id && val.id === oldVal?.id && historyIndex.value >= 0) {
      history.value[historyIndex.value] = snap;
      discardDraft();
      return;
    }
    history.value = [snap];
    historyIndex.value = 0;
    offerDraftRestore(snap);
  },
  { immediate: true },
);

const isDirty = computed(
  () => snapshotOf(props.record) !== savedSnapshot.value,
);
const canUndo = computed(
  () =>
    historyIndex.value > 0 ||
    snapshotOf(props.record) !== history.value[historyIndex.value],
);
const canRedo = computed(() => historyIndex.value < history.value.length - 1);

const applySnapshot = (index: number) => {
  const snap = history.value[index];
  if (snap === undefined) return;
  historyIndex.value = index;
  const record = JSON.parse(snap);
  applyingHistory = true;
  emits('update:record', record);
  const count = record.columns?.length ?? 0;
  if (currentIndex.value >= count) currentIndex.value = count - 1;
  panelRevision.value++;
  nextTick(syncDraft);
};

const handleUndo = () => {
  flushSnapshot();
  if (historyIndex.value > 0) applySnapshot(historyIndex.value - 1);
};

const handleRedo = () => {
  flushSnapshot();
  if (canRedo.value) applySnapshot(historyIndex.value + 1);
};

const isEditableTarget = (target: EventTarget | null) => {
  const el = target as HTMLElement | null;
  if (!el) return false;
  return (
    el.isContentEditable || ['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)
  );
};

// 弹窗关闭后设计器可能仍挂载但不可见，此时不响应快捷键和离开提示
const isDesignerVisible = () =>
  (formDesignerRef.value?.getClientRects().length ?? 0) > 0;

// 画布与预览会真实请求远程组件的接口：配错的接口由设计器接管，每个接口只提示一次并标到字段上
const FIELD_API_BUILTIN: Record<string, string[]> = {
  ApiDict: ['/sys/dict/getByDictType'],
  UserSelect: ['/sys/user/select', '/sys/user/page', '/sys/dept/tree'],
};
const fieldApiDefaults: Record<string, string> = Object.fromEntries(
  componentSelectGroups.flatMap((group: any) =>
    group.items.flatMap((item: any) =>
      (item.props || [])
        .filter(
          (p: any) =>
            p.fieldName === `ext.${item.value}_api` &&
            typeof (p.initialValue ?? p.defaultValue) === 'string',
        )
        .map((p: any) => [item.value, p.initialValue ?? p.defaultValue]),
    ),
  ),
);
const fieldApis = computed(() =>
  collectFieldApis(props.record?.columns || [], {
    builtin: FIELD_API_BUILTIN,
    defaults: fieldApiDefaults,
  }),
);
const apiIssues = ref<Record<string, string>>({});
const notifiedApis = new Set<string>();
const apiIssueByIndex = computed(() => {
  const map = new Map<number, { api: string; reason: string }>();
  fieldApis.value.forEach((indexes, api) => {
    const reason = apiIssues.value[api];
    if (reason) indexes.forEach((index) => map.set(index, { api, reason }));
  });
  return map;
});
const stopApiErrorWatch = onApiError((info) => {
  if (!isDesignerVisible()) return false;
  const api = matchFieldApi(fieldApis.value, info.url);
  if (!api) return false;
  const reason = info.msg || `HTTP ${info.status ?? ''}`.trim();
  if (apiIssues.value[api] !== reason) {
    apiIssues.value = { ...apiIssues.value, [api]: reason };
  }
  if (!notifiedApis.has(api)) {
    notifiedApis.add(api);
    const columns: any[] = props.record?.columns || [];
    const fields = (fieldApis.value.get(api) || [])
      .map((index) => columns[index]?.remark || columns[index]?.fieldName)
      .join('、');
    message.warning({
      content: $t('dev.designer.fieldApiFailed', { api, fields, reason }),
      duration: 6,
    });
  }
  return true;
});

// 选中控件时的单键操作：删除、上下切换、Alt+方向键移动
const handleFieldKey = (e: KeyboardEvent) => {
  const index = currentIndex.value;
  const count = props.record?.columns?.length ?? 0;
  if (index < 0 || index >= count || e.ctrlKey || e.metaKey) return false;
  if (e.key === 'Delete' || e.key === 'Backspace') {
    handleRemoveField(index);
  } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
    const delta = e.key === 'ArrowUp' ? -1 : 1;
    if (e.altKey) {
      moveField(index, delta);
    } else if (index + delta >= 0 && index + delta < count) {
      selectField(index + delta);
    }
  } else {
    return false;
  }
  return true;
};

const handleKeydown = (e: KeyboardEvent) => {
  if (!isDesignerVisible()) return;
  if (
    e.target instanceof HTMLElement &&
    e.target !== document.body &&
    !formDesignerRef.value?.contains(e.target)
  )
    return;
  const key = e.key.toLowerCase();
  const mod = (e.ctrlKey || e.metaKey) && !e.altKey;
  if (mod && key === 's') {
    e.preventDefault();
    handleSave();
    return;
  }
  // 输入框内保留浏览器原生的撤销、删除和光标移动
  if (isEditableTarget(e.target)) return;
  if (mod && key === 'z' && !e.shiftKey) {
    e.preventDefault();
    handleUndo();
  } else if (mod && (key === 'y' || (key === 'z' && e.shiftKey))) {
    e.preventDefault();
    handleRedo();
  } else if (mod && key === 'd') {
    e.preventDefault();
    if (currentIndex.value >= 0) handleCopyField(currentIndex.value);
  } else if (handleFieldKey(e)) {
    e.preventDefault();
  }
};

const handleBeforeUnload = (e: BeforeUnloadEvent) => {
  if (!isDirty.value || !isDesignerVisible()) return;
  flushSnapshot();
  e.preventDefault();
  e.returnValue = '';
};

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
  window.addEventListener('beforeunload', handleBeforeUnload);
});
onBeforeUnmount(() => {
  stopApiErrorWatch();
  window.removeEventListener('keydown', handleKeydown);
  window.removeEventListener('beforeunload', handleBeforeUnload);
  clearTimeout(snapshotTimer);
  clearTimeout(sortableTimer);
  sortableRef.value?.destroy();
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

// 只处理从左侧组件库拖入；画布内排序由 SortableJS 自己显示占位
const isComponentDrag = (e: DragEvent) =>
  !isDragging.value &&
  [...(e.dataTransfer?.types ?? [])].some(
    (t) => t.toLowerCase() === 'componenttype',
  );

// 拖拽悬停在设计区域
const handleDragOver = (e: DragEvent) => {
  if (!isComponentDrag(e)) return;
  e.preventDefault();
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy';
  }
  const dropZone = e.currentTarget as HTMLElement;
  const targetIndex = calculateDropIndex(e, dropZone);
  updateDropIndicator(dropZone, targetIndex);
};

// 行坐标统一换算到放置区内容坐标系（含滚动偏移）
const getDropGeometry = (dropZone: HTMLElement) => {
  const zoneRect = dropZone.getBoundingClientRect();
  const toLocal = (rect: DOMRect) => ({
    bottom: rect.bottom - zoneRect.top + dropZone.scrollTop,
    left: rect.left - zoneRect.left + dropZone.scrollLeft,
    right: rect.right - zoneRect.left + dropZone.scrollLeft,
    top: rect.top - zoneRect.top + dropZone.scrollTop,
  });
  const rows = [...dropZone.querySelectorAll('.m-drag-row')] as HTMLElement[];
  const wrap = dropZone.querySelector('.m-drag-wrap') as HTMLElement | null;
  const container = wrap
    ? toLocal(wrap.getBoundingClientRect())
    : toLocal(zoneRect);
  return {
    container,
    rects: rows.map((row) => toLocal(row.getBoundingClientRect())),
    zoneRect,
  };
};

// 根据鼠标位置计算插入索引（多列行内按左右半区判断）
const calculateDropIndex = (e: DragEvent, dropZone: HTMLElement) => {
  const { container, rects, zoneRect } = getDropGeometry(dropZone);
  return calcDropIndex(
    rects,
    e.clientX - zoneRect.left + dropZone.scrollLeft,
    e.clientY - zoneRect.top + dropZone.scrollTop,
    container.right - container.left,
  );
};

const removeDropIndicator = (root: ParentNode = document) => {
  root.querySelectorAll('.drop-indicator').forEach((el) => el.remove());
};

// 更新放置指示器：同一行内显示竖线，换行处显示横线
const updateDropIndicator = (dropZone: HTMLElement, targetIndex: number) => {
  removeDropIndicator(dropZone);
  if (targetIndex < 0) return;
  const { container, rects } = getDropGeometry(dropZone);
  const pos = calcDropIndicator(rects, targetIndex, container);
  const indicator = document.createElement('div');
  indicator.className = `drop-indicator drop-indicator-${pos.orientation}`;
  indicator.style.left = `${pos.left}px`;
  indicator.style.top = `${pos.top}px`;
  if (pos.orientation === 'vertical') {
    indicator.style.height = `${pos.size}px`;
  } else {
    indicator.style.width = `${pos.size}px`;
  }
  dropZone.append(indicator);
};

// 离开设计区域
const handleDragLeave = (e: DragEvent) => {
  const relatedTarget = e.relatedTarget as HTMLElement | null;
  const dropZone = e.currentTarget as HTMLElement;
  if (!relatedTarget || !dropZone.contains(relatedTarget)) {
    removeDropIndicator(dropZone);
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
  removeDropIndicator(dropZone);
};

// 左侧拖拽结束
const handleLeftDragEnd = () => {
  removeDropIndicator();
};

// 新建字段：默认 ext + 组件专属默认值，名称序号避开已有字段
const createColumn = (item: any, columns: any[]) => {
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
  // initialValue 只写进新建控件，不参与运行时默认值合并，已保存的字段行为不变
  item.props?.forEach((prop: any) => {
    const value = prop.initialValue ?? prop.defaultValue;
    if (value !== undefined && prop.fieldName?.startsWith('ext.')) {
      ext[prop.fieldName.slice(4)] = value;
    }
  });
  const seq = nextFieldSeq(columns, item.value);
  return {
    fieldName: `${item.value}_${seq}`,
    remark: `${item.label}_${seq}`,
    component: item.value,
    schemaId: props.record.id,
    ext,
  };
};

const findComponentItem = (componentType: string, componentLabel = '') =>
  componentSelectGroups
    .flatMap((g) => g.items)
    .find((i) => i.value === componentType) || {
    label: componentLabel || componentType,
    value: componentType,
  };

// 等表单按新 schema 渲染完再滚动，让新增或移动的控件出现在视野内
const revealField = async (index: number) => {
  await nextTick();
  await nextTick();
  const rows = formDesignerRef.value?.querySelectorAll(
    '.m-drag-wrap .m-drag-row',
  );
  rows?.[index]?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
};

const insertColumn = (column: any, index: number) => {
  const columns = [...(props.record?.columns || [])];
  const targetIndex = Math.min(Math.max(index, 0), columns.length);
  columns.splice(targetIndex, 0, column);
  commitRecord({ ...props.record, columns });
  currentIndex.value = targetIndex;
  showFormSettings.value = false;
  revealField(targetIndex);
};

const moveField = (index: number, delta: number) => {
  const columns = [...(props.record?.columns || [])];
  const target = index + delta;
  if (target < 0 || target >= columns.length) return;
  const [moved] = columns.splice(index, 1);
  columns.splice(target, 0, moved);
  commitRecord({ ...props.record, columns });
  currentIndex.value = target;
  revealField(target);
};

// 未设置 span 时按整行渲染
const isFullSpan = (col: any) => (Number(col?.ext?.span) || 24) >= 24;

const toggleFieldSpan = (index: number) => {
  const columns = [...(props.record?.columns || [])];
  const col = columns[index];
  if (!col) return;
  columns[index] = {
    ...col,
    ext: { ...col.ext, span: isFullSpan(col) ? 12 : 24 },
  };
  commitRecord({ ...props.record, columns });
  panelRevision.value++;
};

// 添加字段到设计区域（拖入时按指示器位置，否则追加到末尾）
const addFieldToForm = (
  componentType: string,
  componentLabel: string,
  insertIndex: number = -1,
) => {
  const columns = props.record?.columns || [];
  const item = findComponentItem(componentType, componentLabel);
  insertColumn(
    createColumn(item, columns),
    insertIndex >= 0 ? insertIndex : columns.length,
  );
};

// 复制字段：插入到原字段之后，绑定字段换成新的不冲突名称
const handleCopyField = (index: number) => {
  const columns = props.record?.columns || [];
  const source = columns[index];
  if (!source) return;
  // eslint-disable-next-line unicorn/prefer-structured-clone -- source 来自 Vue 响应式 record，Proxy 不可 structuredClone
  const copy = JSON.parse(JSON.stringify(source));
  delete copy.id;
  const base = source.fieldName || source.component;
  copy.fieldName = `${base}_${nextFieldSeq(columns, base)}`;
  copy.remark = `${source.remark || base}${$t('dev.designer.copySuffix')}`;
  insertColumn(copy, index + 1);
};

const handleRemoveField = (rowIndex: number) => {
  const dataSource = [...props.record.columns];
  dataSource.splice(rowIndex, 1);
  commitRecord({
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

// ==================== 右侧属性面板 ====================
const leftTab = ref('components');
const componentItemMap = new Map<string, any>(
  componentSelectGroups.flatMap((g) => g.items).map((i: any) => [i.value, i]),
);
const conditionConflicts = computed(() =>
  findConditionConflicts(props.record?.columns || []),
);
const outline = computed(() => {
  const columns: any[] = props.record?.columns || [];
  const counts = new Map<string, number>();
  columns.forEach((col) => {
    if (col?.fieldName) {
      counts.set(col.fieldName, (counts.get(col.fieldName) || 0) + 1);
    }
  });
  const conflicted = new Set(
    conditionConflicts.value.flatMap((c) => c.indexes),
  );
  return columns.map((col, index) => {
    const item = componentItemMap.get(col?.component);
    return {
      apiIssue: apiIssueByIndex.value.get(index),
      componentLabel: item?.label || col?.component,
      conditioned: hasDisplayCondition(col),
      conflict: conflicted.has(index),
      fieldName: col?.fieldName,
      icon: item?.icon || 'ant-design:appstore-outlined',
      index,
      required: col?.ext?.required === 1,
      sameName: (counts.get(col?.fieldName) || 0) > 1,
      title: col?.remark || col?.fieldName || '-',
    };
  });
});
const outlineKeyword = ref('');
const filteredOutline = computed(() =>
  outline.value.filter((row) =>
    matchesKeyword(
      [row.title, row.fieldName, row.componentLabel],
      outlineKeyword.value,
    ),
  ),
);
const handleOutlineEnter = () => {
  const [first] = filteredOutline.value;
  if (first) selectField(first.index);
};
const outlineTabLabel = computed(
  () => `${$t('dev.designer.outlineTab')} (${outline.value.length})`,
);
// 画布选中字段时，大纲同步滚动到对应项
watch(currentIndex, async (val) => {
  if (val < 0 || leftTab.value !== 'outline') return;
  await nextTick();
  formDesignerRef.value
    ?.querySelector(`.m-outline-item[data-index="${val}"]`)
    ?.scrollIntoView({ block: 'nearest' });
});
const showFormSettings = ref(false);
const panelMode = computed(() =>
  currentIndex.value < 0 || showFormSettings.value ? 'form' : 'field',
);
const currentColumn = computed<Record<string, any>>(
  () => props.record.columns?.[currentIndex.value] || {},
);
const currentComponentItem = computed<any>(() =>
  componentSelectGroups
    .flatMap((g) => g.items)
    .find((i: any) => i.value === currentColumn.value.component),
);
watch(currentIndex, (val, oldVal) => {
  if (val >= 0 && val !== oldVal) {
    showFormSettings.value = false;
  }
});

// ==================== 拖拽 & 选中 ====================
const svg = (path: string) =>
  `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="${path}"/></svg>`;
const ROW_ICONS = {
  copy: svg(
    'M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z',
  ),
  down: svg('M11 4h2v12l5.5-5.5 1.42 1.42L12 19.84l-7.92-7.92L5.5 10.5 11 16z'),
  full: svg('M3 5h18v14H3V5zm2 2v10h14V7H5z'),
  half: svg('M3 5h8v14H3V5zm2 2v10h4V7H5zm8-2h8v14h-8V5zm2 2v10h4V7h-4z'),
  remove: svg(
    'M9 3h6l1 1h4v2H4V4h4l1-1zM6 8h12l-1 13H7L6 8zm4 2v9h1.5v-9H10zm2.5 0v9H14v-9h-1.5z',
  ),
  up: svg('M13 20h-2V8l-5.5 5.5-1.42-1.42L12 4.16l7.92 7.92-1.42 1.42L13 8z'),
};
type RowAction = 'copy' | 'down' | 'remove' | 'span' | 'up';

const handleRowAction = (e: Event) => {
  e.stopPropagation();
  const btn = e.currentTarget as HTMLElement;
  if (btn.classList.contains('is-disabled')) return;
  const index = Number(btn.dataset.index);
  const action = btn.dataset.action as RowAction;
  switch (action) {
    case 'copy': {
      handleCopyField(index);
      break;
    }
    case 'remove': {
      handleRemoveField(index);
      break;
    }
    case 'span': {
      toggleFieldSpan(index);
      break;
    }
    default: {
      moveField(index, action === 'up' ? -1 : 1);
    }
  }
};

const createRowToolbar = () => {
  const toolbar = document.createElement('div');
  toolbar.className = 'm-drag-row-toolbar';
  (['up', 'down', 'span', 'copy', 'remove'] as RowAction[]).forEach(
    (action) => {
      const btn = document.createElement('div');
      btn.className = `m-drag-row-action m-drag-row-${action}`;
      btn.dataset.action = action;
      btn.addEventListener('click', handleRowAction);
      toolbar.append(btn);
    },
  );
  return toolbar;
};

const updateRowToolbar = (toolbar: HTMLElement, index: number) => {
  const columns = props.record?.columns || [];
  const full = isFullSpan(columns[index]);
  const meta: Record<RowAction, [string, string, boolean]> = {
    up: [ROW_ICONS.up, $t('dev.designer.moveUp'), index === 0],
    down: [
      ROW_ICONS.down,
      $t('dev.designer.moveDown'),
      index >= columns.length - 1,
    ],
    span: [
      full ? ROW_ICONS.half : ROW_ICONS.full,
      full ? $t('dev.designer.toHalfRow') : $t('dev.designer.toFullRow'),
      false,
    ],
    copy: [ROW_ICONS.copy, $t('dev.designer.copyField'), false],
    remove: [ROW_ICONS.remove, $t('common.delete'), false],
  };
  toolbar.querySelectorAll<HTMLElement>('.m-drag-row-action').forEach((btn) => {
    const [icon, title, disabled] = meta[btn.dataset.action as RowAction];
    btn.innerHTML = icon;
    btn.title = title;
    btn.dataset.index = `${index}`;
    btn.classList.toggle('is-disabled', disabled);
  });
};

// 原生拖拽被 Esc 取消时没有 drop 事件，只剩 dropEffect 为 none 的 dragend
const isDragCancelled = (e: any) =>
  e.originalEvent?.type === 'dragend' &&
  e.originalEvent.dataTransfer?.dropEffect === 'none';

// SortableJS 拖拽排序结束
const handleSortableEnd = (e: any) => {
  if (isDragCancelled(e) && e.oldIndex !== e.newIndex) {
    const rows = e.from.children;
    e.from.insertBefore(
      e.item,
      rows[e.oldIndex + (e.oldIndex > e.newIndex ? 1 : 0)] ?? null,
    );
    return;
  }
  if (e.oldIndex === e.newIndex) return;
  const dataSource = [...props.record.columns];
  const [removed] = dataSource.splice(e.oldIndex, 1);
  dataSource.splice(e.newIndex, 0, removed);
  commitRecord({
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
    // 选中行的操作条
    let toolbar = item.querySelector('.m-drag-row-toolbar');
    if (!toolbar) {
      toolbar = createRowToolbar();
      item.append(toolbar);
    }
    // 点击行选中
    let clickHandler = item.querySelector('.m-drag-row-click-handler');
    if (!clickHandler) {
      clickHandler = document.createElement('div');
      clickHandler.className = 'm-drag-row-click-handler';
      clickHandler.style.cssText =
        'position: absolute; top: 0; left: 32px; right: 0; bottom: 0; cursor: pointer; z-index: 0;';
      clickHandler.addEventListener('click', handleRowClick);
      item.append(clickHandler);
    }
    clickHandler.dataset.index = `${index}`;
    // 更新选中状态
    if (selectedIndex === index) {
      item.classList.add('m-drag-row-active');
      updateRowToolbar(toolbar, index);
    } else {
      item.classList.remove('m-drag-row-active');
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
  showFormSettings.value = false;
  // 立即更新 UI
  const domElement = formDesignerRef.value?.querySelector('.m-drag-wrap');
  if (domElement) {
    initOpDom(domElement, rowIndex);
  }
};

const initSortable = () => {
  clearTimeout(sortableTimer);
  if (!formDesignerRef.value?.isConnected) return;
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
      revertOnSpill: true,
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
    sortableTimer = setTimeout(initSortable, 100);
  }
};

const handleAdd = (item: any) => {
  const columns = props.record?.columns || [];
  // 插入位置：选中项之后，或末尾
  const insertIndex =
    currentIndex.value >= 0 && currentIndex.value < columns.length
      ? currentIndex.value + 1
      : columns.length;
  insertColumn(createColumn(item, columns), insertIndex);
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

const selectField = (index: number) => {
  currentIndex.value = index;
  showFormSettings.value = false;
  nextTick(() => {
    const domElement = formDesignerRef.value?.querySelector('.m-drag-wrap');
    if (!domElement) return;
    initOpDom(domElement, index);
    const rows = domElement.querySelectorAll('.m-drag-row');
    rows[index]?.scrollIntoView({ block: 'nearest' });
  });
};

const emitSave = () => {
  flushSnapshot();
  const cleanedRecord = cleanSchema(props.record);
  emits('save', cleanedRecord);
};

// 保存前检查：绑定字段为空或不合法时阻断；同名且缺少显示条件时提醒确认
const handleSave = () => {
  const columns = props.record?.columns || [];
  const [issue] = findFieldIssues(columns);
  if (issue) {
    selectField(issue.index);
    message.error(
      issue.type === 'empty'
        ? $t('dev.designer.fieldNameRequired', { index: issue.index + 1 })
        : $t('dev.designer.fieldNameInvalid', { field: issue.fieldName }),
    );
    return;
  }
  const invalidRule = findValidationIssue(columns);
  if (invalidRule) {
    selectField(invalidRule.index);
    message.error(
      $t(`dev.designer.invalidRule${invalidRule.type}`, {
        field: invalidRule.field,
      }),
    );
    return;
  }
  const duplicates = findUnconditionedDuplicates(columns);
  const conflicts = conditionConflicts.value;
  if (duplicates.length === 0 && conflicts.length === 0) {
    emitSave();
    return;
  }
  const lines = [
    duplicates.length > 0 &&
      $t('dev.designer.duplicateConfirmContent', {
        fields: duplicates.join('、'),
      }),
    ...conflicts.map((c) =>
      $t('dev.designer.conditionConflictLine', {
        controller: c.controller,
        field: c.fieldName,
        values: c.values.join('、'),
      }),
    ),
  ].filter(Boolean);
  Modal.confirm({
    title: $t('dev.designer.duplicateConfirmTitle'),
    content: h(
      'div',
      lines.map((line) => h('p', { style: 'margin: 0 0 4px' }, line)),
    ),
    okText: $t('dev.designer.saveAnyway'),
    onOk: emitSave,
  });
};

defineExpose({
  discardDraft,
  isDirty: () => isDirty.value,
  redo: handleRedo,
  save: handleSave,
  undo: handleUndo,
});

// ==================== 预览模式 ====================
const handleExportJson = () => {
  const content = JSON.stringify(cleanSchema(props.record), null, 2);
  const url = URL.createObjectURL(
    new Blob([content], { type: 'application/json' }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = `${props.record?.tableName || 'form-schema'}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
};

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

  commitRecord({
    ...props.record,
    columns: newColumns,
  });
  currentIndex.value = -1;
  message.info($t('dev.designer.importUndoTip'));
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
      v-show="!leftCollapsed"
      class="m-designer-left flex h-full w-[340px] flex-col overflow-hidden"
      style="background-color: var(--m-designer-bg)"
    >
      <Tabs v-model:active-key="leftTab" class="h-full" size="small">
        <TabPane key="components" :tab="$t('dev.designer.componentsTab')">
          <div class="flex h-full flex-col">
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
                        <Icon
                          :icon="item.icon || 'ant-design:appstore-outlined'"
                        />
                        <span class="ml-2">{{ item.label }}</span>
                      </div>
                    </div>
                  </div>
                </CollapsePanel>
              </Collapse>
            </div>
          </div>
        </TabPane>
        <TabPane key="outline" :tab="outlineTabLabel">
          <div class="flex h-full flex-col">
            <div v-if="outline.length > 0" class="mb-2 flex-shrink-0">
              <Input
                v-model:value="outlineKeyword"
                :placeholder="$t('dev.designer.searchFields')"
                allow-clear
                @press-enter="handleOutlineEnter"
              >
                <template #prefix>
                  <Icon icon="ant-design:search-outlined" />
                </template>
              </Input>
            </div>
            <div class="m-outline m-custom-scrollbar flex-1 overflow-y-auto">
              <div v-if="outline.length === 0" class="m-outline-empty">
                {{ $t('dev.designer.noFields') }}
              </div>
              <div
                v-else-if="filteredOutline.length === 0"
                class="m-outline-empty"
              >
                {{ $t('dev.designer.noMatchedFields') }}
              </div>
              <div
                v-for="row in filteredOutline"
                :key="row.index"
                class="m-outline-item"
                :class="{ 'is-active': row.index === currentIndex }"
                :data-index="row.index"
                @click="selectField(row.index)"
              >
                <Icon :icon="row.icon" class="m-outline-icon" />
                <div class="m-outline-main">
                  <div class="m-outline-title">{{ row.title }}</div>
                  <div class="m-outline-sub">
                    {{ row.componentLabel }} · {{ row.fieldName || '-' }}
                  </div>
                </div>
                <div class="m-outline-tags">
                  <Tag v-if="row.required" color="red">
                    {{ $t('dev.designer.badgeRequired') }}
                  </Tag>
                  <Tag v-if="row.conditioned" color="blue">
                    {{ $t('dev.designer.badgeCondition') }}
                  </Tag>
                  <Tooltip
                    v-if="row.conflict"
                    :title="$t('dev.designer.conditionConflictTip')"
                  >
                    <Tag color="error">
                      {{ $t('dev.designer.badgeConflict') }}
                    </Tag>
                  </Tooltip>
                  <Tag v-else-if="row.sameName" color="orange">
                    {{ $t('dev.designer.badgeSameName') }}
                  </Tag>
                  <Tooltip
                    v-if="row.apiIssue"
                    :title="
                      $t('dev.designer.fieldApiIssue', {
                        api: row.apiIssue.api,
                        reason: row.apiIssue.reason,
                      })
                    "
                  >
                    <Tag color="warning">
                      {{ $t('dev.designer.badgeApiError') }}
                    </Tag>
                  </Tooltip>
                </div>
                <div class="m-outline-actions" @click.stop>
                  <Tooltip :title="$t('dev.designer.copyField')">
                    <Button
                      size="small"
                      type="text"
                      @click="handleCopyField(row.index)"
                    >
                      <Icon icon="ant-design:copy-outlined" />
                    </Button>
                  </Tooltip>
                  <Tooltip :title="$t('common.delete')">
                    <Button
                      danger
                      size="small"
                      type="text"
                      @click="handleRemoveField(row.index)"
                    >
                      <Icon icon="ant-design:delete-outlined" />
                    </Button>
                  </Tooltip>
                </div>
              </div>
            </div>
          </div>
        </TabPane>
      </Tabs>
    </div>
    <div class="h-full min-w-0 flex-1 overflow-hidden pl-2 pr-2">
      <Card ref="designAreaRef" class="form-design-area h-full">
        <template #title>
          <Tooltip
            :title="
              leftCollapsed
                ? $t('dev.designer.expandComponents')
                : $t('dev.designer.collapseComponents')
            "
          >
            <Button
              size="small"
              type="text"
              class="m-left-toggle mr-1"
              @click="leftCollapsed = !leftCollapsed"
            >
              <Icon
                :icon="
                  leftCollapsed
                    ? 'ant-design:menu-unfold-outlined'
                    : 'ant-design:menu-fold-outlined'
                "
              />
            </Button>
          </Tooltip>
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
          <Tag v-if="isDirty" color="orange" class="m-dirty-tag">
            {{ $t('dev.designer.unsaved') }}
          </Tag>
          <Tooltip :title="`${$t('dev.designer.undo')} (Ctrl+Z)`">
            <Button size="small" :disabled="!canUndo" @click="handleUndo">
              <Icon icon="ant-design:undo-outlined" />
            </Button>
          </Tooltip>
          <Tooltip :title="`${$t('dev.designer.redo')} (Ctrl+Y)`">
            <Button
              size="small"
              class="ml-1"
              :disabled="!canRedo"
              @click="handleRedo"
            >
              <Icon icon="ant-design:redo-outlined" />
            </Button>
          </Tooltip>
          <Tooltip placement="bottom" :overlay-style="{ maxWidth: '320px' }">
            <template #title>
              <div
                v-for="line in shortcutLines"
                :key="line[0]"
                class="m-shortcut-line"
              >
                <kbd>{{ line[0] }}</kbd>
                <span>{{ line[1] }}</span>
              </div>
            </template>
            <Button size="small" type="text" class="ml-1">
              <Icon icon="ant-design:question-circle-outlined" />
            </Button>
          </Tooltip>
          <Tooltip
            :title="
              compactToolbar
                ? isFullscreen
                  ? $t('dev.designer.exitFullscreen')
                  : $t('dev.designer.fullscreen')
                : ''
            "
          >
            <Button size="small" class="ml-2" @click="handleFullscreen">
              <Icon
                :icon="
                  isFullscreen
                    ? 'ant-design:fullscreen-exit-outlined'
                    : 'ant-design:fullscreen-outlined'
                "
              />
              <span v-if="!compactToolbar">
                {{
                  isFullscreen
                    ? $t('dev.designer.exitFullscreen')
                    : $t('dev.designer.fullscreen')
                }}
              </span>
            </Button>
          </Tooltip>
          <Tooltip :title="compactToolbar ? $t('dev.designer.importJson') : ''">
            <Button size="small" class="ml-2" @click="handleImportJson">
              <Icon icon="ant-design:upload-outlined" />
              <span v-if="!compactToolbar">
                {{ $t('dev.designer.importJson') }}
              </span>
            </Button>
          </Tooltip>
          <Tooltip :title="$t('dev.designer.exportJson')">
            <Button size="small" class="ml-1" @click="handleExportJson">
              <Icon icon="ant-design:download-outlined" />
            </Button>
          </Tooltip>
          <Tooltip
            :title="compactToolbar ? $t('dev.designer.dialogPreview') : ''"
          >
            <Button size="small" class="ml-2" @click="handlePreview">
              <Icon icon="ant-design:eye-outlined" />
              <span v-if="!compactToolbar">
                {{ $t('dev.designer.dialogPreview') }}
              </span>
            </Button>
          </Tooltip>
          <Tooltip
            :title="compactToolbar ? `${$t('dev.designer.save')} (Ctrl+S)` : ''"
          >
            <Button
              type="primary"
              class="ml-2"
              size="small"
              @click="handleSave"
            >
              <Icon icon="ant-design:save-outlined" />
              <span v-if="!compactToolbar">{{ $t('dev.designer.save') }}</span>
            </Button>
          </Tooltip>
        </template>
        <div
          class="design-drop-zone h-full min-h-[200px] overflow-y-auto"
          @dragover="handleDragOver"
          @dragleave="handleDragLeave"
          @drop="handleDropOnForm"
        >
          <div v-if="isCanvasEmpty" class="m-canvas-empty">
            <Icon icon="ant-design:drag-outlined" class="m-canvas-empty-icon" />
            <div class="m-canvas-empty-title">
              {{ $t('dev.designer.dropHint') }}
            </div>
            <div class="m-canvas-empty-desc">
              {{ $t('dev.designer.canvasEmptyDesc') }}
            </div>
          </div>
          <component :is="markRaw(Form)" />
        </div>
      </Card>
    </div>
    <div
      class="m-form-designer-tabs flex h-full w-[340px] flex-col overflow-hidden"
      style="background-color: var(--m-designer-bg)"
    >
      <div class="m-props-header">
        <template v-if="panelMode === 'field'">
          <div class="m-props-header-icon">
            <Icon
              :icon="
                currentComponentItem?.icon || 'ant-design:appstore-outlined'
              "
            />
          </div>
          <div class="m-props-header-main">
            <div class="m-props-header-title">
              {{ currentColumn.remark || currentColumn.fieldName }}
            </div>
            <div class="m-props-header-sub">
              {{ currentComponentItem?.label || currentColumn.component }} ·
              {{ currentColumn.fieldName }}
            </div>
          </div>
          <Button size="small" @click="showFormSettings = true">
            <Icon icon="ant-design:setting-outlined" />
            {{ $t('dev.designer.formSettings') }}
          </Button>
        </template>
        <template v-else>
          <div class="m-props-header-icon">
            <Icon icon="ant-design:form-outlined" />
          </div>
          <div class="m-props-header-main">
            <div class="m-props-header-title">
              {{ $t('dev.designer.formSettings') }}
            </div>
            <div class="m-props-header-sub">
              {{ mRecord.remark || mRecord.tableName }}
            </div>
          </div>
          <Button
            v-if="currentIndex >= 0"
            size="small"
            @click="showFormSettings = false"
          >
            <Icon icon="ant-design:arrow-left-outlined" />
            {{ $t('dev.designer.backToField') }}
          </Button>
        </template>
      </div>
      <div class="m-props-body">
        <div v-show="panelMode === 'form'" class="h-full overflow-y-auto">
          <FormProps v-model:value="mRecord" />
        </div>
        <div v-show="panelMode === 'field'" class="h-full">
          <ControlProps
            v-model:value="mRecord"
            :api-issue="apiIssueByIndex.get(currentIndex)"
            :current-index="currentIndex"
            :revision="panelRevision"
          >
            <template #field-extra="slotProps">
              <slot name="field-props-extra" v-bind="slotProps"></slot>
            </template>
          </ControlProps>
        </div>
      </div>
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

    // 选中行的操作条：挂在选中框右下角，落在行间留白里，不压住控件本身
    .m-drag-row-toolbar {
      position: absolute;
      right: 0;
      bottom: -11px;
      // 只须压过 .m-drag-row-click-handler(z-index:0)；根节点已 isolation，别用大数外溢到抽屉/弹层之上
      z-index: 10;
      display: none;
      gap: 1px;
      padding: 1px;
      background: hsl(var(--primary));
      border-radius: 0 0 4px 4px;
    }

    .m-drag-row-action {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 20px;
      color: #fff;
      cursor: pointer;
      border-radius: 2px;

      &:hover {
        background: rgb(255 255 255 / 20%);
      }

      &.is-disabled {
        cursor: not-allowed;
        opacity: 0.4;

        &:hover {
          background: transparent;
        }
      }
    }

    .m-drag-row-remove:not(.is-disabled):hover {
      background: #ff4d4f;
    }

    // 选中状态：整框描边；顶部横线留给拖入时的插入指示
    &.m-drag-row-active {
      background: var(--m-designer-active-bg, #e6f7ff);
      outline: 2px solid hsl(var(--primary));
      outline-offset: -2px;

      > .m-drag-row-toolbar {
        display: flex;
      }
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
        background: #003a70 !important;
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

    // 拖拽悬停时
    &.drag-over {
      background: var(--m-designer-drop-hover-bg, #e6f7ff);
      border-color: var(--m-designer-drop-hover-border, #1890ff);
    }
  }

  // 空画布引导；不拦截鼠标，拖放仍落在放置区上
  .m-canvas-empty {
    position: absolute;
    inset: 24px;
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-items: center;
    justify-content: center;
    color: hsl(var(--muted-foreground));
    pointer-events: none;
    border: 2px dashed hsl(var(--border));
    border-radius: 8px;

    .m-canvas-empty-icon {
      font-size: 36px;
      opacity: 0.6;
    }

    .m-canvas-empty-title {
      font-size: 15px;
      color: hsl(var(--foreground));
    }

    .m-canvas-empty-desc {
      font-size: 12px;
    }
  }

  .m-shortcut-line {
    display: flex;
    gap: 8px;
    align-items: center;
    line-height: 22px;

    kbd {
      min-width: 108px;
      font-family: inherit;
      opacity: 0.85;
    }
  }

  .form-design-area .ant-card-head-title {
    display: flex;
    align-items: center;
    min-width: 0;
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

  // 左侧拖拽放置指示器（绝对定位在放置区内，多列行内显示竖线）
  .design-drop-zone {
    position: relative;
  }

  .drop-indicator {
    position: absolute;
    z-index: 5;
    pointer-events: none;
    background: var(--m-designer-indicator-color, #1890ff);
    border-radius: 2px;
    box-shadow: 0 0 6px
      var(--m-designer-indicator-color-end, rgba(24, 144, 255, 0.6));
    animation: drop-pulse 0.8s ease-in-out infinite;
  }

  .drop-indicator-horizontal {
    height: 4px;
  }

  .drop-indicator-vertical {
    width: 4px;
  }

  @keyframes drop-pulse {
    0%,
    100% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }

  .m-dirty-tag {
    margin-right: 8px;
  }

  // 左侧：组件库与字段大纲
  .m-designer-left {
    .ant-tabs {
      display: flex;
      flex-direction: column;
      height: 100%;
    }

    .ant-tabs-nav {
      padding: 0 12px;
      margin-bottom: 8px;
    }

    .ant-tabs-content-holder {
      flex: 1;
      min-height: 0;
    }

    .ant-tabs-content,
    .ant-tabs-tabpane {
      height: 100%;
    }
  }

  .m-outline-empty {
    padding: 32px 0;
    color: hsl(var(--muted-foreground));
    text-align: center;
  }

  .m-outline-item {
    display: flex;
    gap: 8px;
    align-items: center;
    padding: 6px 8px;
    cursor: pointer;
    border: 1px solid transparent;
    border-radius: 4px;

    &:hover {
      background: hsl(var(--accent));
    }

    &.is-active {
      background: hsl(var(--primary) / 10%);
      border-color: hsl(var(--primary) / 40%);
    }

    .m-outline-icon {
      flex-shrink: 0;
      color: hsl(var(--primary));
    }

    .m-outline-main {
      flex: 1;
      min-width: 0;
    }

    .m-outline-title,
    .m-outline-sub {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .m-outline-sub {
      font-size: 12px;
      color: hsl(var(--muted-foreground));
    }

    .m-outline-tags {
      display: flex;
      flex-shrink: 0;

      .ant-tag {
        margin-inline-end: 2px;
        padding-inline: 4px;
        font-size: 11px;
        line-height: 18px;
      }
    }

    .m-outline-actions {
      display: none;
      flex-shrink: 0;
    }

    &:hover .m-outline-actions,
    &.is-active .m-outline-actions {
      display: flex;
    }
  }

  // 右侧属性面板：头部固定，主体内的 Tabs 独立滚动
  .m-form-designer-tabs {
    .m-props-header {
      display: flex;
      flex-shrink: 0;
      gap: 8px;
      align-items: center;
      padding: 10px 12px;
      border-bottom: 1px solid hsl(var(--border));
    }

    .m-props-header-icon {
      display: flex;
      flex-shrink: 0;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      font-size: 16px;
      color: hsl(var(--primary));
      background: hsl(var(--primary) / 10%);
      border-radius: 6px;
    }

    .m-props-header-main {
      flex: 1;
      min-width: 0;
    }

    .m-props-header-title {
      overflow: hidden;
      font-size: 14px;
      font-weight: 600;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .m-props-header-sub {
      overflow: hidden;
      font-size: 12px;
      color: hsl(var(--muted-foreground));
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .m-props-body {
      flex: 1;
      min-height: 0;
    }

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
