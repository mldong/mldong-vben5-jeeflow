import type { Component } from 'vue';

import type { CustomComponentType } from './types';

import { componentMap as viewComponentMap } from '#/components/view/component-map';
import { toPascalCase } from '#/util/tool';

const componentMap = new Map<CustomComponentType | string, Component>();

// import.meta.glob() 直接引入所有的模块 Vite 独有的功能
// 支持两种形式：
// 1. ./components/*.vue - 单文件组件
// 2. ./components/*/index.ts - 目录导出组件
const modules = import.meta.glob(
  [
    './components/**/*.vue',
    './components/*/index.ts',
    '../../views/**/components/form/*.vue',
  ],
  { eager: true },
);

/**
 * 从模块中提取组件
 * 支持 .vue 文件和 index.ts 导出
 */
const extractComponent = (mod: any): Component | null => {
  // 1. 直接是组件（.vue 文件）
  if (mod?.default) {
    return mod.default;
  }
  // 2. index.ts 导出 default
  if (mod?.default?.default) {
    return mod.default.default;
  }
  return null;
};

/**
 * 从路径中提取组件名
 * - ./components/ApiDict.vue -> ApiDict
 * - ./components/user-select/index.ts -> UserSelect
 * - ../../views/dev/schema-field/components/form/m-select-options.vue -> MSelectOptions
 */
const extractComponentName = (key: string): null | string => {
  // 匹配 ./components/xxx.vue、./components/xxx/index.ts 或 views 下的 components/form/xxx.vue
  const match = key.match(
    /\/components\/(?:form\/(?=[^/]+\.vue$))?([^/]+)(?:\.vue|\/index\.ts)$/,
  );
  if (match) {
    return toPascalCase(match[1]);
  }
  return null;
};

// 加入到路由集合中
Object.keys(modules).forEach((key) => {
  if (!key.includes('-ignore')) {
    const comp = extractComponent((modules as any)[key]);
    const compName = extractComponentName(key);
    if (comp && compName) {
      componentMap.set(compName, comp);
    }
  }
});
/**
 * 注册组件
 * @param components
 */
export const registerComponent = (components: any) => {
  componentMap.forEach((value, key) => {
    components[key] = value as Component;
  });
  registerViewComponent(components);
};

/**
 * 注册view组件
 * @param components
 */
export const registerViewComponent = (components: any) => {
  viewComponentMap.forEach((value, key) => {
    components[`View-${key}`] = value as Component;
  });
};
export { componentMap };
