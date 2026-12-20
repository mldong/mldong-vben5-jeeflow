<script setup lang="ts">
import { ref, watch } from 'vue';

import { Button, Form, Input, InputNumber } from 'ant-design-vue';

import { Icon } from '#/components/icon';
import { $t } from '#/locales';

const props = defineProps<{
  /** 设置后多出「分组」列，写入 option.ext[groupKey]，供分组单选/多选组按组展示 */
  groupKey?: string;
  /** 与 groupKey 配合，写入 option.ext[sortKey]，决定分组先后 */
  sortKey?: string;
  value?: any[];
}>();

const emit = defineEmits<{
  'update:value': [val: any[]];
}>();

const list = ref<any[]>([]);

// 同步外部数据
watch(
  () => props.value,
  (val) => {
    if (Array.isArray(val) && val.length > 0) {
      list.value = val.map((item) => ({ ...item, ext: { ...item.ext } }));
    }
  },
  { immediate: true },
);

// mount 时初始化空列表
list.value = [];

// 新增选项
const addItem = () => {
  list.value.push(
    props.groupKey
      ? { label: '', value: '', ext: {} }
      : { label: '', value: '' },
  );
  emitUpdate();
};

// 删除选项
const removeItem = (index: number) => {
  list.value.splice(index, 1);
  emitUpdate();
};

// 更新父组件：未填分组/排序的选项不留空 ext，保持与普通选项同形
const emitUpdate = () => {
  emit(
    'update:value',
    list.value.map(({ ext, ...item }) => {
      const kept = Object.fromEntries(
        Object.entries(ext || {}).filter(
          ([, v]) => v !== '' && v !== null && v !== undefined,
        ),
      );
      return Object.keys(kept).length > 0 ? { ...item, ext: kept } : item;
    }),
  );
};
</script>

<template>
  <div class="w-full">
    <div class="mb-2 flex text-sm font-semibold text-gray-600">
      <div class="flex-1">
        {{ $t('component.labelValueEditor.labelColumn') }}
      </div>
      <div class="ml-2 flex-1">
        {{ $t('component.labelValueEditor.valueColumn') }}
      </div>
      <template v-if="groupKey">
        <div class="ml-2 flex-1">
          {{ $t('component.labelValueEditor.groupColumn') }}
        </div>
        <div v-if="sortKey" class="ml-2 w-16">
          {{ $t('component.labelValueEditor.sortColumn') }}
        </div>
      </template>
      <div class="w-10"></div>
    </div>

    <div class="space-y-2">
      <div v-for="(item, index) in list" :key="index" class="flex items-center">
        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.label"
            :placeholder="
              $t('common.pleaseInput', {
                field: $t('component.labelValueEditor.label'),
              })
            "
            @change="emitUpdate"
          />
        </Form.Item>

        <Form.Item class="mb-0 mr-2 flex-1">
          <Input
            v-model:value="item.value"
            :placeholder="
              $t('common.pleaseInput', {
                field: $t('component.labelValueEditor.value'),
              })
            "
            @change="emitUpdate"
          />
        </Form.Item>

        <template v-if="groupKey">
          <Form.Item class="mb-0 mr-2 flex-1">
            <Input
              v-model:value="item.ext[groupKey]"
              :placeholder="$t('component.labelValueEditor.groupPlaceholder')"
              @change="emitUpdate"
            />
          </Form.Item>
          <Form.Item v-if="sortKey" class="mb-0 mr-2 w-16">
            <InputNumber
              v-model:value="item.ext[sortKey]"
              class="w-full"
              :min="0"
              :placeholder="$t('component.labelValueEditor.sortPlaceholder')"
              @change="emitUpdate"
            />
          </Form.Item>
        </template>

        <Button type="text" danger @click="removeItem(index)" class="w-10">
          <Icon icon="ant-design:delete-outlined" />
        </Button>
      </div>
    </div>

    <Button type="dashed" block @click="addItem" class="mt-3">
      <Icon icon="ant-design:plus-outlined" />
      {{ $t('component.labelValueEditor.addOption') }}
    </Button>
  </div>
</template>

<style scoped></style>
