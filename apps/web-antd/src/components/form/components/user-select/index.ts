// 子组件
import UserSelectDrawer from './user-select-drawer.vue';
import UserSelectModal from './user-select-modal.vue';
import UserSelectTree from './user-select-tree.vue';
import UserSelectMain from './user-select.vue';

// 注册子组件到主组件（方便统一导出）
(UserSelectMain as any).drawer = UserSelectDrawer;
(UserSelectMain as any).modal = UserSelectModal;
(UserSelectMain as any).tree = UserSelectTree;

export default UserSelectMain;

// 导出子组件（可选，方便外部使用）
export { UserSelectDrawer, UserSelectModal, UserSelectTree };
