<script setup lang="ts">
import type { PropType } from 'vue';

import { computed, onMounted, watch } from 'vue';

import { usePreferences } from '@vben/preferences';

import { Radio } from 'ant-design-vue';

import { $t } from '#/locales';

const props = defineProps({
  value: {
    type: [String, Number, Boolean, Object] as PropType<any>,
    default: undefined,
  },
  groupColumns: {
    type: Number,
    default: 5,
    validator: (value: number) => value >= 1 && value <= 5,
  },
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

const mValue = computed({
  get() {
    return props.value;
  },
  set(val) {
    emits('update:value', val); // 单选：直接传 val
  },
});

// 分组逻辑保持不变（复用）
const groupedOptions = computed<any>(() => {
  const groups: any = {};
  const sortMap: any = {};
  props.options.forEach((option: any) => {
    let groupName = option.ext?.[props.groupKey];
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

  return Object.keys(groups)
    .map((groupName) => ({
      groupName,
      sort: sortMap[`${groupName}`],
      options: groups[groupName],
    }))
    .toSorted((a, b) => a.sort - b.sort);
});

// 主题样式逻辑保持不变（可复用）
onMounted(() => {
  updateThemeVars(isDark.value);
});

watch(
  () => isDark.value,
  (val) => {
    updateThemeVars(val);
  },
);

function updateThemeVars(dark: boolean) {
  document.documentElement.style.setProperty(
    '--radio-group-background-color',
    dark ? '220deg 13.06% 9%' : 'white',
  );
  document.documentElement.style.setProperty(
    '--radio-group-border-color',
    dark ? '220deg 13.06% 15%' : '#d9d9d9',
  );
  document.documentElement.style.setProperty(
    '--radio-group-header-background',
    dark ? '220deg 13.06% 12%' : '#fafafa',
  );
  document.documentElement.style.setProperty(
    '--radio-group-header-border-color',
    dark ? '220deg 13.06% 20%' : '#f0f0f0',
  );
  document.documentElement.style.setProperty(
    '--radio-group-text-color',
    dark ? 'rgb(255 255 255)' : '#333',
  );
  document.documentElement.style.setProperty(
    '--radio-group-title-color',
    dark ? 'rgb(255 255 255)' : '#000',
  );
  document.documentElement.style.setProperty(
    '--radio-group-hover-border-color',
    dark ? '220deg 13.06% 40%' : '#40a9ff',
  );
  document.documentElement.style.setProperty(
    '--radio-group-hover-shadow',
    dark ? '0 2px 8px rgb(24 144 255 / 5%)' : '0 2px 8px rgb(24 144 255 / 10%)',
  );
}
</script>

<template>
  <div class="radio-group-container">
    <Radio.Group
      v-bind="$attrs"
      v-model:value="mValue"
      :disabled="view || $attrs.disabled === true"
      class="grouped-radio-wrapper w-full"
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
              <Radio
                :value="option.value"
                :disabled="option.disabled"
                class="custom-radio-vertical"
              >
                <span class="option-label-vertical">{{ option.label }}</span>
                <span v-if="option.remark" class="option-remark-vertical">
                  ({{ option.remark }})
                </span>
              </Radio>
            </div>
          </div>
        </div>
      </div>
    </Radio.Group>
  </div>
</template>

<style scoped>
/* 将所有 --checkbox- 替换为 --radio- */
@media screen and (min-width: 1601px) {
  .group-options-vertical {
    grid-template-columns: repeat(5, 1fr) !important;
  }
}

/* ... 其他响应式规则保持不变 ... */

.radio-group-container {
  width: 100%;
  padding: 10px;
  background-color: var(--radio-group-background-color);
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
  background: var(--radio-group-background-color);
  border: 1px solid var(--radio-group-border-color);
  border-radius: 6px;
  box-shadow: 0 1px 2px rgb(0 0 0 / 3%);
}

.group-header-vertical {
  display: flex;
  align-items: center;
  padding: 5px 16px;
  background: var(--radio-group-header-background);
  border-bottom: 1px solid var(--radio-group-header-border-color);
}

.group-title-vertical {
  font-size: 14px;
  font-weight: 600;
  color: var(--radio-group-title-color);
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

.custom-radio-vertical {
  display: flex;
  align-items: center;
  width: 100%;
}

.option-label-vertical {
  font-size: 14px;
  color: var(--radio-group-text-color);
}

.option-remark-vertical {
  font-size: 12px;
  color: var(--radio-group-text-color);
  opacity: 0.7;
}

/* 悬停效果 */
.option-group-vertical:hover {
  border-color: var(--radio-group-hover-border-color);
  box-shadow: var(--radio-group-hover-shadow);
}
</style>
