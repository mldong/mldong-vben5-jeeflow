import { Boot } from '@wangeditor-next/editor';
import attachmentModule from '@wangeditor-next/plugin-attachment';

// 附件菜单由独立插件提供。注册必须在模块级：放进组件 setup 会让每个编辑器实例
// 都注册一次，第二个实例起就报 "Duplicated key 'uploadAttachment' in menu items"。
// 用全局标记防重复：开发态 HMR 会重新执行本模块，重复注册同样会报错。
const FLAG = '__mldongWangEditorAttachmentRegistered__';

if (!(globalThis as Record<string, any>)[FLAG]) {
  Boot.registerModule(attachmentModule);
  (globalThis as Record<string, any>)[FLAG] = true;
}
