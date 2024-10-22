<script setup lang="ts">
import type { ActionItem, PopConfirm } from './types';

import { computed, type PropType, reactive, toRaw } from 'vue';

import { useAccess } from '@vben/access';
import { isBoolean, isFunction } from '@vben/utils';

import {
  ElButton,
  ElDropdown,
  ElDropdownItem,
  ElDropdownMenu,
  ElPopconfirm,
  ElSpace,
} from 'element-plus';

import { Icon } from '#/components/icon';

const props = defineProps({
  actions: {
    type: Array as PropType<ActionItem[]>,
    default() {
      return [];
    },
  },
  dropDownActions: {
    type: Array as PropType<ActionItem[]>,
    default() {
      return [];
    },
  },
  divider: {
    type: Boolean,
    default: true,
  },
});
const { hasAccessByCodes } = useAccess();
const popconfirmRef = reactive<any>({});
function isIfShow(action: ActionItem): boolean {
  const ifShow = action.ifShow;

  let isIfShow = true;

  if (isBoolean(ifShow)) {
    isIfShow = ifShow;
  }
  if (isFunction(ifShow)) {
    isIfShow = ifShow(action);
  }
  return isIfShow;
}

const getActions = computed(() => {
  return (toRaw(props.actions) || [])
    .filter((action) => {
      return (
        (hasAccessByCodes(action.auth || []) ||
          (action.auth || []).length === 0) &&
        isIfShow(action)
      );
    })
    .map((action) => {
      const { popConfirm } = action;
      return {
        // getPopupContainer: document.body,
        ...action,
        ...popConfirm,
        onConfirm: popConfirm?.confirm,
        onCancel: popConfirm?.cancel,
        enable: !!popConfirm,
      };
    });
});
const getDropdownList = computed((): any[] => {
  return (toRaw(props.dropDownActions) || [])
    .filter((action) => {
      return (
        (hasAccessByCodes(action.auth || []) ||
          (action.auth || []).length === 0) &&
        isIfShow(action)
      );
    })
    .map((action, index) => {
      const { label, popConfirm } = action;
      return {
        ...action,
        ...popConfirm,
        onConfirm: popConfirm?.confirm,
        onCancel: popConfirm?.cancel,
        text: label,
        divider:
          index < props.dropDownActions.length - 1 ? props.divider : false,
      };
    });
});
const getPopConfirmProps = (attrs: PopConfirm) => {
  const originAttrs: any = attrs;
  delete originAttrs.icon;
  if (attrs.confirm && isFunction(attrs.confirm)) {
    originAttrs.onConfirm = attrs.confirm;
    delete originAttrs.confirm;
  }
  if (attrs.cancel && isFunction(attrs.cancel)) {
    originAttrs.onCancel = attrs.cancel;
    delete originAttrs.cancel;
  }
  return originAttrs;
};
const getButtonProps = (action: ActionItem): any => {
  const res = {
    ...action,
    type: action.type || 'primary',
  };
  delete res.icon;
  return res;
};
const handleCommand = (index: number) => {
  const action = getDropdownList.value[index];
  if (action.onClick && isFunction(action.onClick)) {
    action.onClick();
  } else {
    const currentPopconfirmRef = popconfirmRef[index.toString()];
    currentPopconfirmRef?.click();
  }
};
const handleRef = (e: any, index: number) => {
  popconfirmRef[index.toString()] = e;
};
</script>

<template>
  <div class="m-table-action">
    <ElSpace :size="2">
      <template v-for="(action, index) in getActions" :key="index">
        <ElPopconfirm
          v-if="action.popConfirm"
          v-bind="getPopConfirmProps(action.popConfirm)"
        >
          <template v-if="action.popConfirm.icon" #icon>
            <Icon :icon="action.popConfirm.icon" />
          </template>
          <ElButton v-bind="getButtonProps(action)">
            <Icon v-if="action.icon" :icon="action.icon" />
            {{ action.label }}
          </ElButton>
        </ElPopconfirm>
        <ElButton
          v-else
          v-bind="getButtonProps(action)"
          @click="action.onClick"
        >
          <Icon v-if="action.icon" :icon="action.icon" />
          {{ action.label }}
        </ElButton>
      </template>
    </ElSpace>

    <ElDropdown
      v-if="getDropdownList.length > 0"
      :hide-on-click="false"
      :teleported="false"
      trigger="hover"
      @command="handleCommand"
    >
      <template #default>
        <div>
          <slot name="more">
            <ElButton link size="small" style="margin-left: 6px" type="primary">
              <Icon class="icon-more" icon="ep:more" />
            </ElButton>
          </slot>
          <template v-for="(action, index) in getDropdownList" :key="index">
            <ElPopconfirm
              v-if="action.popConfirm"
              v-bind="getPopConfirmProps(action.popConfirm)"
            >
              <template #reference>
                <span :ref="(e) => handleRef(e, index)"></span>
              </template>
            </ElPopconfirm>
          </template>
        </div>
      </template>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem
            v-for="(action, index) in getDropdownList"
            :key="index"
            :command="index"
          >
            <Icon v-if="action.icon" :icon="action.icon" />
            {{ action.label }}
          </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>
  </div>
</template>
