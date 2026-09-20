<script setup lang="ts">
import type { PropType } from 'vue';

import { computed, onMounted, watch } from 'vue';

import { usePreferences } from '@vben/preferences';

import { Checkbox, CheckboxGroup } from 'ant-design-vue';

import { $t } from '#/locales';

const props = defineProps({
  value: {
    type: Array as PropType<any[]>,
    default: () => [],
  },
  // 每个分组内选项的列数
  groupColumns: {
    type: Number,
    default: 5,
    validator: (value: number) => value >= 1 && value <= 5, // 修改为允许1-5
  },
  // 新增：未分组的显示名称
  ungroupedName: {
    type: String,
    default: () => $t('component.classGroup.ungrouped'),
  },
  groupKey: {
    type: String,
    default: 'appCodeName',
  },
  sortKey: {
    type: String,
    default: 'sort',
  },
  options: {
    type: Array,
    default: () => [],
  },
  view: {
    type: Boolean,
    default: false,
  },
});

const emits = defineEmits(['update:value']);
const { isDark } = usePreferences();

// 不使用 useVModel，而是手动处理双向绑定
const mValue = computed({
  get() {
    return props.value;
  },
  set(val) {
    emits('update:value', val);
  },
});

// 按照 ext.appCodeName 分组，空值归为未分组
const groupedOptions = computed<any>(() => {
  const groups: any = {};
  const sortMap: any = {};
  props.options.forEach((option: any) => {
    // 处理空值情况
    let groupName = option.ext?.[props.groupKey];

    // 如果 appCodeName 为空、null、undefined 或空字符串，则归为未分组
    if (!groupName || groupName.trim() === '') {
      groupName = props.ungroupedName;
      sortMap[`${groupName}`] = 9_999_999_999_999;
    } else {
      sortMap[`${groupName}`] = option.ext?.[props.sortKey] || 999;
    }

    if (!groups[groupName]) {
      groups[groupName] = [];
    }
    groups[groupName].push(option);
  });

  // 对分组进行排序，确保"未分组"在最后
  return Object.keys(groups)
    .map((groupName) => ({
      groupName,
      sort: sortMap[`${groupName}`],
      options: groups[groupName],
    }))
    .toSorted((a, b) => {
      // 按sort正序排序
      return a.sort - b.sort;
    });
});
onMounted(() => {
  document.documentElement.style.setProperty(
    '--checkbox-group-background-color',
    isDark.value ? '220deg 13.06% 9%' : 'white',
  );
  document.documentElement.style.setProperty(
    '--checkbox-group-border-color',
    isDark.value ? '220deg 13.06% 15%' : '#d9d9d9',
  );
  document.documentElement.style.setProperty(
    '--checkbox-group-header-background',
    isDark.value ? '220deg 13.06% 12%' : '#fafafa',
  );
  document.documentElement.style.setProperty(
    '--checkbox-group-header-border-color',
    isDark.value ? '220deg 13.06% 20%' : '#f0f0f0',
  );
  document.documentElement.style.setProperty(
    '--checkbox-group-text-color',
    isDark.value ? 'rgb(255 255 255)' : '#333',
  );
  document.documentElement.style.setProperty(
    '--checkbox-group-title-color',
    isDark.value ? 'rgb(255 255 255)' : '#000',
  );
  document.documentElement.style.setProperty(
    '--checkbox-group-hover-border-color',
    isDark.value ? '220deg 13.06% 40%' : '#40a9ff',
  );
  document.documentElement.style.setProperty(
    '--checkbox-group-hover-shadow',
    isDark.value
      ? '0 2px 8px rgb(24 144 255 / 5%)'
      : '0 2px 8px rgb(24 144 255 / 10%)',
  );
});

watch(
  () => isDark.value,
  (val) => {
    document.documentElement.style.setProperty(
      '--checkbox-group-background-color',
      val ? '220deg 13.06% 9%' : 'white',
    );
    document.documentElement.style.setProperty(
      '--checkbox-group-border-color',
      val ? '220deg 13.06% 15%' : '#d9d9d9',
    );
    document.documentElement.style.setProperty(
      '--checkbox-group-header-background',
      val ? '220deg 13.06% 12%' : '#fafafa',
    );
    document.documentElement.style.setProperty(
      '--checkbox-group-header-border-color',
      val ? '220deg 13.06% 20%' : '#f0f0f0',
    );
    document.documentElement.style.setProperty(
      '--checkbox-group-text-color',
      val ? 'rgb(255 255 255)' : '#333',
    );
    document.documentElement.style.setProperty(
      '--checkbox-group-title-color',
      val ? 'rgb(255 255 255)' : '#000',
    );
    document.documentElement.style.setProperty(
      '--checkbox-group-hover-border-color',
      val ? '220deg 13.06% 40%' : '#40a9ff',
    );
    document.documentElement.style.setProperty(
      '--checkbox-group-hover-shadow',
      val
        ? '0 2px 8px rgb(24 144 255 / 5%)'
        : '0 2px 8px rgb(24 144 255 / 10%)',
    );
  },
);
</script>
<template>
  <div class="checkbox-group-container">
    <CheckboxGroup
      v-bind="$attrs"
      v-model:value="mValue"
      :disabled="view || $attrs.disabled === true"
      class="grouped-checkbox-wrapper w-full"
    >
      <div class="groups-vertical-container">
        <div
          v-for="group in groupedOptions"
          :key="group.groupName"
          class="option-group-vertical"
        >
          <div class="group-header-vertical">
            <span class="group-title-vertical">{{ group.groupName }}</span>
          </div>
          <div
            class="group-options-vertical"
            :style="{
              gridTemplateColumns: `repeat(${groupColumns}, 1fr)`,
            }"
          >
            <div
              v-for="option in group.options"
              :key="option.value"
              class="option-item-vertical"
            >
              <Checkbox
                :value="option.value"
                :disabled="option.disabled"
                class="custom-checkbox-vertical"
              >
                <span class="option-label-vertical">{{ option.label }}</span>
                <span v-if="option.remark" class="option-remark-vertical">
                  ({{ option.remark }})
                </span>
              </Checkbox>
            </div>
          </div>
        </div>
      </div>
    </CheckboxGroup>
  </div>
</template>

<style scoped>
/* 响应式设计 */
@media screen and (min-width: 1601px) {
  .group-options-vertical {
    grid-template-columns: repeat(5, 1fr) !important;
  }
}

@media screen and (min-width: 1201px) and (max-width: 1600px) {
  .group-options-vertical {
    grid-template-columns: repeat(4, 1fr) !important;
  }
}

@media screen and (min-width: 769px) and (max-width: 1200px) {
  .group-options-vertical {
    grid-template-columns: repeat(3, 1fr) !important;
  }
}

@media screen and (min-width: 481px) and (max-width: 768px) {
  .group-options-vertical {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}

@media (max-width: 480px) {
  .group-options-vertical {
    grid-template-columns: 1fr !important;
  }
}

.checkbox-group-container {
  width: 100%;
  padding: 10px;
  background-color: var(--checkbox-group-background-color);
  border-radius: 5px;
  box-shadow: 0 1px 2px rgb(255 255 255 / 10%);
}

.groups-vertical-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
}

.option-group-vertical {
  overflow: hidden;
  background: var(--checkbox-group-background-color);
  border: 1px solid var(--checkbox-group-border-color);
  border-radius: 6px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 3%);
}

.group-header-vertical {
  display: flex;
  align-items: center;
  padding: 5px 16px;
  background: var(--checkbox-group-header-background);
  border-bottom: 1px solid var(--checkbox-group-header-border-color);
}

.group-title-vertical {
  font-size: 14px;
  font-weight: 600;
  color: var(--checkbox-group-title-color);
}

.group-options-vertical {
  display: grid;
  grid-template-columns: repeat(var(--group-columns, 5), 1fr);
  gap: 12px;
  padding: 16px;
}

.option-item-vertical {
  display: flex;
  align-items: center;
}

.custom-checkbox-vertical {
  display: flex;
  align-items: center;
  width: 100%;
}

.option-label-vertical {
  font-size: 14px;
  color: var(--checkbox-group-text-color);
}

.option-remark-vertical {
  font-size: 12px;
  color: var(--checkbox-group-text-color);
  opacity: 0.7;
}

/* 根据列数调整间距 */
.group-options-vertical[style*='grid-template-columns: repeat(5, 1fr)'] {
  gap: 6px;
}

.group-options-vertical[style*='grid-template-columns: repeat(4, 1fr)'] {
  gap: 8px;
}

.group-options-vertical[style*='grid-template-columns: repeat(3, 1fr)'] {
  gap: 12px;
}

.group-options-vertical[style*='grid-template-columns: repeat(2, 1fr)'] {
  gap: 16px;
}

/* 悬停效果 */
.option-group-vertical:hover {
  border-color: var(--checkbox-group-hover-border-color);
  box-shadow: var(--checkbox-group-hover-shadow);
}
</style>
