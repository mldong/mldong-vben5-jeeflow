import { onActivated } from 'vue';

/**
 * 兼容宿主标签页缓存：页面被 KeepAlive 复用时调一次组件暴露的 refresh()。
 * 首次 activated 与组件自身 onMounted 重复，跳过。
 */
export function usePageActivationRefresh(pageRef: { value: any }) {
  let first = true;
  onActivated(() => {
    if (first) {
      first = false;
      return;
    }
    pageRef.value?.refresh?.();
  });
}
