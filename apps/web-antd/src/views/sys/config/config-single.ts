import type {
  RouteLocationNormalizedLoadedGeneric,
  RouteRecordNormalized,
} from 'vue-router';

const CONFIG_CODE_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidConfigCode(code: string): boolean {
  return CONFIG_CODE_PATTERN.test(code);
}

export function configCodeToSlug(code: string): string {
  return String(code ?? '')
    .trim()
    .toLowerCase()
    .replaceAll('_', '-');
}

export function configCodeFromRoutePath(path: string): null | string {
  const segments = String(path ?? '')
    .split('/')
    .filter(Boolean);
  const slug = segments[segments.length - 1] ?? '';
  if (!SLUG_PATTERN.test(slug)) {
    return null;
  }
  const code = slug.replaceAll('-', '_').toUpperCase();
  return isValidConfigCode(code) ? code : null;
}

// keep-alive 缓存页面的 useRoute() 指向全局当前路由，切走后仍会随目标路由变化；
// 只有本页路由记录仍在 matched 中才说明当前路由就是本页，避免拿目标路径末段推导编码
export function configCodeFromActiveRoute(
  route: Pick<RouteLocationNormalizedLoadedGeneric, 'matched' | 'path'>,
  ownRecord: RouteRecordNormalized | undefined,
): null | string {
  if (!ownRecord || !route.matched.includes(ownRecord)) {
    return null;
  }
  return configCodeFromRoutePath(route.path);
}
