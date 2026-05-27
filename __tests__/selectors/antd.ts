/**
 * Ant Design 选择器规范
 * 适用于: web-antd, web-antdv-next
 *
 * 重要规范:
 * 1. TableAction 下拉菜单使用 hover 触发（不是 click）
 * 2. Vben Modal 确认按钮文本含空格: "确 认"
 * 3. 表单字段使用 name 属性定位（非 placeholder）
 */

export const antdSelectors = {
  // 登录相关
  login: {
    username: 'input[name="userName"]',
    password: 'input[name="password"]',
    submitButton: 'button:has-text("登录")',
  },

  // 用户菜单（头像按钮，点击展开下拉菜单）
  userMenu: {
    // 通用：header 中下拉菜单触发器
    userButton: 'header [aria-haspopup="menu"]',
    logout: 'text=退出登录',
  },

  // Modal/Dialog
  modal: {
    // ✅ Vben Modal 使用 role="dialog"
    container: '[role="dialog"]',
    // ✅ 确认按钮文本含空格: "确 认"
    confirm: 'button:has-text("确 认")',
    cancel: 'button:has-text("取 消")',
    close: 'button:has-text("×")',
  },

  // ⚠️ Vben 表单字段使用 name 属性定位
  // ❌ 不要用 placeholder，Vben 组件的 placeholder 可能有空格
  form: {
    // ✅ 正确：使用 name 属性
    input: (name: string) => `[role="dialog"] input[name="${name}"]`,
    textarea: (name: string) => `[role="dialog"] textarea[name="${name}"]`,
    // ⚠️ 备选：placeholder 匹配（可能不稳定）
    inputByPlaceholder: (placeholder: string) =>
      `[placeholder='${placeholder}']`,
  },

  // TableAction 下拉菜单（使用 hover 触发）
  tableAction: {
    // ⚠️ 重要：下拉按钮使用 hover 触发，不是 click
    dropdownTrigger: (rowSelector: string) =>
      `${rowSelector} button.ant-btn-icon-only`,
    // 下拉菜单项
    dropdownMenu: '.ant-dropdown-menu',
    dropdownItem: '.ant-dropdown-menu-item',
    // 按文本查找菜单项
    dropdownItemByText: (text: string) =>
      `.ant-dropdown-menu-item:has-text("${text}")`,
  },

  // VXE Table 树形表格
  vxeTree: {
    // 展开节点图标
    expandIcon: '.vxe-table-icon-caret-right',
    // 折叠节点图标
    collapseIcon: '.vxe-table-icon-caret-down',
    // 节点行
    treeRow: 'table tbody tr',
    firstRow: 'table tbody tr:first-child',
    lastRow: 'table tbody tr:last-child',
  },

  // VXE Table checkbox 选择器
  vxeCheckbox: {
    // ✅ Vxe Table checkbox 列选择器（关键！）
    // 正确：配合行过滤使用
    checkboxCell: (rowText: string) =>
      `getByRole('row').filter({hasText: '${rowText}'}).locator('.vxe-cell--checkbox')`,
    // ❌ 错误：直接使用 getByRole('checkbox') 不工作
  },

  // 表格操作
  table: {
    addButton: 'button:has-text("新增")',
    expandButton: 'button:has-text("展开")',
    collapseButton: 'button:has-text("折叠")',
    searchButton: 'button:has-text("搜 索")',
    resetButton: 'button:has-text("重置")',
    row: (text: string) => `getByRole('row').filter({hasText: '${text}'})`,
    rowButton: (rowText: string, btnName: string) =>
      `getByRole('row').filter({hasText: '${rowText}'}).getByRole('button', {name: '${btnName}'})`,
    rowDropdown: (rowText: string) =>
      `getByRole('row').filter({hasText: '${rowText}'}).locator('.ant-btn').click()`,
    checkbox: (rowText: string) =>
      `getByRole('row').filter({hasText: '${rowText}'}).locator('.ant-checkbox-input')`,
  },

  // 下拉选择
  dropdown: {
    trigger: (name: string) => `getByRole('combobox', {name: '${name}'})`,
    panel: '.ant-select-dropdown',
    option: (text: string) => `.ant-select-dropdown >> text=${text}`,
  },

  // 通用
  common: {
    loading: '.ant-spin',
    message: '.ant-message',
    modal: '.ant-modal',
    drawer: '.ant-drawer',
    dropdown: '.ant-dropdown',
  },

  // 按钮样式
  button: {
    iconOnly: '.ant-btn-icon-only',
    link: '.ant-btn-link',
    primary: '.ant-btn-primary',
  },
};

export default antdSelectors;
