<script setup lang="ts">
import type { PropType } from 'vue';

import { computed } from 'vue';

import { Checkbox, CheckboxGroup } from 'ant-design-vue';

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
    default: '默认分组',
  },
  groupKey: {
    type: String,
    default: 'appCodeName',
  },
  options: {
    type: Array,
    default: () => [],
  },
});
const emits = defineEmits(['update:value']);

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

  props.options.forEach((option: any) => {
    // 处理空值情况
    let groupName = option.ext?.[props.groupKey];

    // 如果 appCodeName 为空、null、undefined 或空字符串，则归为未分组
    if (!groupName || groupName.trim() === '') {
      groupName = props.ungroupedName;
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
      options: groups[groupName],
    }))
    .sort((a, b) => {
      // 将未分组放在最后
      if (a.groupName === props.ungroupedName) return 1;
      if (b.groupName === props.ungroupedName) return -1;
      // 其他分组按名称排序
      return a.groupName.localeCompare(b.groupName);
    });
});
</script>
<template>
  <div class="checkbox-group-container">
    <CheckboxGroup
      v-bind="$attrs"
      v-model:value="mValue"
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
  background-color: white;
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
  background: #fff;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 3%);
}

.group-header-vertical {
  display: flex;
  align-items: center;
  padding: 5px 16px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.group-title-vertical {
  font-size: 14px;
  font-weight: 600;
  color: #000;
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
  color: #333;
}

.option-remark-vertical {
  font-size: 12px;
  color: #666;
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
  border-color: #40a9ff;
  box-shadow: 0 2px 8px rgb(24 144 255 / 10%);
}
</style>
