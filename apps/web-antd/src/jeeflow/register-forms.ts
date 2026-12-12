import type { Component } from 'vue';

type RegisterForm = (
  formKey: string,
  component: Component,
  options?: { scenes?: Array<'approve' | 'detail' | 'start'> },
) => void;

/**
 * 宿主表单自动注册约定：
 * - views 下任意 wf-form 目录的 .vue 文件 → 申请级表单（发起 + 详情）
 * - views 下任意 tf-form 目录的 .vue 文件 → 节点级办理表单（审批）
 * 组件用 defineOptions({ name, title }) 声明注册键与下拉展示名；
 * 设计师「业务表单」「任务表单」下拉按同一 name 取值。
 */
export function registerHostForms(registerForm: RegisterForm) {
  const wfModules = import.meta.glob('../views/**/wf-form/*.vue', {
    eager: true,
  }) as Record<string, any>;
  const tfModules = import.meta.glob('../views/**/tf-form/*.vue', {
    eager: true,
  }) as Record<string, any>;

  for (const [path, mod] of Object.entries(wfModules)) {
    const component = mod?.default;
    if (path.includes('-ignore') || !component?.name) continue;
    registerForm(component.name, component, { scenes: ['start', 'detail'] });
  }
  for (const [path, mod] of Object.entries(tfModules)) {
    const component = mod?.default;
    if (path.includes('-ignore') || !component?.name) continue;
    registerForm(component.name, component, { scenes: ['approve'] });
  }
}
