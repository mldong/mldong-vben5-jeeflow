<script setup lang="ts">
import type { PropType } from 'vue';

import type { ActionItem } from './types';

import { computed, h } from 'vue';

import { useAccess } from '@vben/access';
import { confirm } from '@vben/common-ui';
import { isBoolean, isFunction } from '@vben/utils';

import { Button, Dropdown, Space, Tooltip } from 'antdv-next';

import { Icon } from '#/components/icon';

const props = defineProps({
  actions: { type: Array as PropType<ActionItem[]>, default: () => [] },
  dropDownActions: { type: Array as PropType<ActionItem[]>, default: () => [] },
  divider: { type: Boolean, default: true },
  useVbenConfirm: { type: Boolean, default: true },
  spaceProps: { type: Object, default: () => ({}) },
});

const { hasAccessByCodes } = useAccess();

function isIfShow(action: ActionItem) {
  if (isBoolean(action.ifShow)) return action.ifShow;
  if (isFunction(action.ifShow)) return action.ifShow(action);
  return true;
}

// 过滤按钮权限
const realActions = computed(() =>
  props.actions.filter(
    (a) => (hasAccessByCodes(a.auth || []) || !a.auth?.length) && isIfShow(a),
  ),
);

// 过滤下拉权限
const realDropdownActions = computed(() =>
  props.dropDownActions.filter(
    (a) => (hasAccessByCodes(a.auth || []) || !a.auth?.length) && isIfShow(a),
  ),
);

// 按钮：只处理一次，不重复绑定
const getActions = computed(() =>
  realActions.value.map((action) => {
    const copy = { ...action };

    // 只在没有处理过的时候绑定
    if (props.useVbenConfirm && copy.popConfirm) {
      const oriClick = copy.onClick;
      const pop = copy.popConfirm;

      copy.onClick = () => {
        confirm({
          content: pop.title || '',
          confirmText: pop.okText || '确定',
          cancelText: pop.cancelText || '取消',
          showCancel: true,
          beforeClose: ({ isConfirm }) => {
            if (isConfirm) {
              oriClick?.();
              pop.confirm?.();
            }
            return true;
          },
        });
      };
      delete copy.popConfirm;
    }
    return copy;
  }),
);

// 下拉菜单：完全独立，不重复、不嵌套
const dropdownMenu = computed(() => {
  return {
    items: realDropdownActions.value.map((action, index) => ({
      key: String(index),
      label: action.label,
      icon: action.icon ? () => h(Icon, { icon: action.icon }) : undefined,
      disabled: action.disabled,
    })),
    onClick: ({ key }: { key: string }) => {
      const action = realDropdownActions.value[Number(key)];
      if (!action) return;

      if (action.popConfirm) {
        confirm({
          content: action.popConfirm.title || '',
          confirmText: action.popConfirm.okText || '确定',
          cancelText: action.popConfirm.cancelText || '取消',
          showCancel: true,
          beforeClose: ({ isConfirm }) => {
            if (isConfirm) {
              action.onClick?.(action);
              action.popConfirm?.confirm?.();
            }
            return true;
          },
        });
      } else {
        action.onClick?.(action);
      }
    },
  };
});

const getButtonProps = (action: ActionItem) => {
  const res = { ...action };
  delete res.icon;
  return res;
};
</script>

<template>
  <div class="m-table-action">
    <Space wrap :size="getActions.some((i) => i.type === 'link') ? 0 : 8">
      <template v-for="(action, index) in getActions" :key="index">
        <Tooltip
          v-bind="
            typeof action.tooltip === 'string'
              ? { title: action.tooltip }
              : action.tooltip
          "
        >
          <Button v-bind="getButtonProps(action) as any" @click="action.onClick">
            <template #icon v-if="action.icon">
              <Icon :icon="action.icon" />
            </template>
            {{ action.label }}
          </Button>
        </Tooltip>
      </template>
    </Space>

    <Dropdown
      v-if="dropdownMenu.items.length > 0"
      :menu="dropdownMenu"
      :trigger="['hover']"
    >
      <slot name="more">
        <Button size="small" type="link">
          <template #icon>
            <Icon icon="ant-design:more-outlined" />
          </template>
        </Button>
      </slot>
    </Dropdown>
  </div>
</template>

<style lang="less">
.m-table-action {
  .ant-btn > .iconify + span,
  .ant-btn > span + .iconify {
    margin-inline-start: 8px;
  }
}
</style>
