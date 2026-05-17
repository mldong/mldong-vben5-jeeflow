---
trigger: always_on
---

# 图标使用规范

> 统一使用项目自定义 Icon 组件，基于 Iconify 图标库

## 🎯 核心原则

### 统一使用 Icon 组件

```vue
<script lang="ts" setup>
// ✅ 正确：使用项目 Icon 组件
import { Icon } from '#/components/icon';
</script>

<template>
  <Icon icon="ant-design:arrow-left-outlined" />
</template>
```

## 📦 Icon 组件使用

### 基本用法

```vue
<script lang="ts" setup>
import { Icon } from '#/components/icon';
</script>

<template>
  <!-- 基本使用 -->
  <Icon icon="ant-design:home-outlined" />

  <!-- 指定尺寸 -->
  <Icon icon="ant-design:setting-outlined" size="20" />
  <Icon icon="ant-design:user-outlined" size="24px" />
</template>
```

### 在按钮中使用

```vue
<script lang="ts" setup>
import { Button } from 'ant-design-vue';
import { Icon } from '#/components/icon';
</script>

<template>
  <Button @click="handleBack">
    <Icon icon="ant-design:arrow-left-outlined" />
    返回
  </Button>

  <Button type="primary" @click="handleAdd">
    <Icon icon="ant-design:plus-outlined" />
    新增
  </Button>
</template>
```

### 在 TableAction 中使用

```vue
<template>
  <TableAction
    :actions="[
      {
        label: '编辑',
        icon: 'ant-design:edit-outlined',
        onClick: handleEdit,
      },
      {
        label: '删除',
        icon: 'ant-design:delete-outlined',
        danger: true,
        onClick: handleDelete,
      },
    ]"
  />
</template>
```

## 🌐 Iconify 图标格式

### 图标命名格式

```
{图标集}:{图标名称}

示例：
ant-design:arrow-left-outlined
ant-design:home-outlined
svg:github              # 本地 SVG 图标
svg:avatar-1            # 本地 SVG 图标
```

### 常用图标集

| 图标集 | 前缀 | 说明 | 示例 |
| --- | --- | --- | --- |
| **Ant Design** | `ant-design:` | Iconify 在线图标 | `ant-design:home-outlined` |
| **Material Design** | `mdi:` | Iconify 在线图标 | `mdi:account` |
| **Font Awesome** | `fa:` | Iconify 在线图标 | `fa:home` |
| **Lucide** | `lucide:` | Iconify 在线图标 | `lucide:home` |
| **本地 SVG** | `svg:` | 项目本地 SVG 文件 | `svg:github` |

### 常用 Ant Design 图标

```
ant-design:home-outlined           # 首页
ant-design:setting-outlined        # 设置
ant-design:user-outlined           # 用户
ant-design:team-outlined           # 团队/部门
ant-design:plus-outlined           # 添加
ant-design:minus-outlined          # 减少
ant-design:edit-outlined           # 编辑
ant-design:delete-outlined         # 删除
ant-design:search-outlined         # 搜索
ant-design:filter-outlined         # 筛选
ant-design:download-outlined       # 下载
ant-design:upload-outlined         # 上传
ant-design:eye-outlined            # 查看
ant-design:eye-invisible-outlined  # 隐藏
ant-design:lock-outlined           # 锁定
ant-design:unlock-outlined         # 解锁
ant-design:bell-outlined           # 消息
ant-design:mail-outlined           # 邮件
ant-design:phone-outlined          # 电话
ant-design:camera-outlined         # 相机
ant-design:picture-outlined        # 图片
ant-design:file-outlined           # 文件
ant-design:folder-outlined         # 文件夹
ant-design:database-outlined       # 数据库
ant-design:cloud-outlined          # 云
ant-design:rocket-outlined         # 火箭
ant-design:star-outlined           # 收藏
ant-design:heart-outlined          # 喜欢
ant-design:like-outlined           # 点赞
ant-design:dislike-outlined        # 踩
ant-design:check-outlined          # 勾选
ant-design:close-outlined          # 关闭
ant-design:question-outlined       # 问号
ant-design:warning-outlined        # 警告
ant-design:info-circle-outlined    # 信息
ant-design:exclamation-outlined    # 感叹号
ant-design:reload-outlined         # 刷新
ant-design:sync-outlined           # 同步
ant-design:arrow-left-outlined     # 左箭头
ant-design:arrow-right-outlined    # 右箭头
ant-design:arrow-up-outlined       # 上箭头
ant-design:arrow-down-outlined     # 下箭头
```

## 📂 本地 SVG 图标

### 使用方式

项目支持使用本地 SVG 图标，通过 `svg:` 前缀引用：

```vue
<script lang="ts" setup>
import { Icon } from '#/components/icon';
</script>

<template>
  <!-- 使用本地 SVG 图标 -->
  <Icon icon="svg:github" size="24" />
  <Icon icon="svg:avatar-1" size="32" />
  <Icon icon="svg:wechat" size="20" />
</template>
```

### 添加本地 SVG 图标

**步骤**：

1. 将 SVG 文件放到 `packages/icons/src/svg/icons/` 目录
2. **重启开发服务器**（`pnpm dev`）
3. 在代码中使用 `svg:文件名` 引用（不需要修改 index.ts）

**说明**：

- `load.ts` 使用 `import.meta.glob('./icons/**')` 自动扫描 `icons/` 目录下的所有 SVG 文件
- 文件名自动转换为图标名称（如 `form.svg` → `svg:form`）
- **必须重启开发服务器**才能生效（因为 `import.meta.glob` 在构建时解析）
- `index.ts` 中的注册是可选的，仅用于 TypeScript 类型提示和导出独立组件

**示例**：

```bash
# 1. 将 SVG 文件放到 icons 目录
cp my-icon.svg packages/icons/src/svg/icons/my-icon.svg

# 2. 重启开发服务器
pnpm dev

# 3. 在代码中直接使用
```

```vue
<!-- 使用方式：通过 Icon 组件 -->
<template>
  <Icon icon="svg:my-icon" size="24" />
</template>
```

**可选：在 index.ts 中注册（仅用于类型提示）**

```typescript
// packages/icons/src/svg/index.ts
import { createIconifyIcon } from '@vben-core/icons';

// 注册图标（可选，仅用于 TypeScript 类型提示）
const SvgMyIconIcon = createIconifyIcon('svg:my-icon');

export { SvgMyIconIcon };
```

```vue
<!-- 使用方式 1：通过 Icon 组件（推荐） -->
<template>
  <Icon icon="svg:my-icon" size="24" />
</template>

<!-- 使用方式 2：直接使用导出的组件 -->
<script lang="ts" setup>
import { SvgMyIconIcon } from '@vben/icons';
</script>

<template>
  <SvgMyIconIcon class="size-6" />
</template>
```

### 已有本地 SVG 图标

| 图标名称                        | 前缀   | 说明                     |
| ------------------------------- | ------ | ------------------------ |
| `svg:github`                    | `svg:` | GitHub 图标              |
| `svg:gitee`                     | `svg:` | Gitee 图标               |
| `svg:wechat`                    | `svg:` | 微信图标                 |
| `svg:qqchat`                    | `svg:` | QQ 图标                  |
| `svg:dingding`                  | `svg:` | 钉钉图标                 |
| `svg:google`                    | `svg:` | Google 图标              |
| `svg:download`                  | `svg:` | 下载图标                 |
| `svg:bell`                      | `svg:` | 铃铛图标                 |
| `svg:cake`                      | `svg:` | 蛋糕图标                 |
| `svg:card`                      | `svg:` | 卡片图标                 |
| `svg:avatar-1` ~ `svg:avatar-4` | `svg:` | 头像图标                 |
| `svg:antdv-logo`                | `svg:` | Ant Design Vue 图标      |
| `svg:antdv-next-logo`           | `svg:` | Ant Design Vue Next 图标 |
| `svg:tdesign-logo`              | `svg:` | TDesign 图标             |

### 本地 SVG vs Iconify 在线图标

| 特性         | 本地 SVG (`svg:`)          | Iconify 在线 (`ant-design:`)  |
| ------------ | -------------------------- | ----------------------------- |
| **加载方式** | 本地文件，打包时加载       | 在线加载，按需加载            |
| **自定义性** | 完全自定义，可使用任何 SVG | 仅限 Iconify 图标库           |
| **离线支持** | ✅ 支持离线使用            | ❌ 需要网络（首次加载后缓存） |
| **适用场景** | 品牌 Logo、特殊定制图标    | 通用 UI 图标                  |
| **文件大小** | 计入打包体积               | 不计入打包体积                |

**注意**：如果启用了离线模式（`VITE_APP_ICON_OFFLINE=true`），Iconify 图标也会从本地加载，无需网络。

## 🔍 查找图标

### Iconify 官网

访问 https://icones.js.org/ 可以浏览和搜索所有可用的图标。

### 使用步骤

1. 打开 https://icones.js.org/
2. 搜索图标（如 "arrow"）
3. 选择图标集（如 "Ant Design Icons"）
4. 复制图标名称（如 `ant-design:arrow-left-outlined`）
5. 在代码中使用

## 🌐 离线图标支持

### 离线模式说明

项目支持**离线环境**下使用 Iconify 图标，通过预加载图标集到本地实现。

### 配置方式

在环境变量文件（`.env` 或 `.env.development`、`.env.production`）中设置：

```bash
# 启用离线图标模式
VITE_APP_ICON_OFFLINE=true
```

### 工作原理

**启用离线模式后**（`VITE_APP_ICON_OFFLINE=true`）：

1. 应用启动时自动加载 `src/util/load-icon.ts`
2. 从 `@iconify/json` 包中导入常用图标集（JSON 格式）
3. 使用 `addCollection()` 将图标集注册到本地
4. 所有图标从本地加载，**无需网络请求**

**未启用离线模式**（默认）：

- 图标通过 Iconify CDN 按需加载
- 首次访问图标时会从网络加载
- 加载后浏览器会缓存图标

### 预加载的图标集

在 `src/util/load-icon.ts` 中已预加载以下图标集：

```typescript
// apps/web-antd/src/util/load-icon.ts
import { addCollection } from '@vben/icons';

import AntDesignIcons from '@iconify/json/json/ant-design.json';
import CarbonIcons from '@iconify/json/json/carbon.json';
import IcIcons from '@iconify/json/json/ic.json';
import LogosIcons from '@iconify/json/json/logos.json';
import LucideIcons from '@iconify/json/json/lucide.json';

addCollection(AntDesignIcons);
addCollection(LucideIcons);
addCollection(CarbonIcons);
addCollection(IcIcons as any);
addCollection(LogosIcons as any);
```

| 图标集         | 前缀          | 说明                  |
| -------------- | ------------- | --------------------- |
| **ant-design** | `ant-design:` | Ant Design 图标库     |
| **lucide**     | `lucide:`     | Lucide 图标库         |
| **carbon**     | `carbon:`     | Carbon 设计系统图标   |
| **ic**         | `ic:`         | Material Design Icons |
| **logos**      | `logos:`      | 品牌 Logo 图标        |

### 添加离线图标集

如需添加更多图标集到离线模式：

```typescript
// apps/web-antd/src/util/load-icon.ts
import { addCollection } from '@vben/icons';

// 1. 导入新的图标集（从 @iconify/json）
import MdiIcons from '@iconify/json/json/mdi.json';

// 2. 注册图标集
addCollection(MdiIcons);
```

**安装图标集包**（如未安装）：

```bash
pnpm add @iconify/json
```

### 在线 vs 离线模式对比

| 特性 | 在线模式（默认） | 离线模式 |
| --- | --- | --- |
| **网络依赖** | ❌ 需要网络（首次加载） | ✅ 完全离线可用 |
| **打包体积** | 小（图标按需加载） | 大（图标集打包到 JS） |
| **加载速度** | 首次慢，后续快（缓存） | 首次快（本地加载） |
| **适用场景** | 有网络的生产环境 | 内网、离线部署环境 |
| **图标数量** | 所有 Iconify 图标（10万+） | 仅预加载的图标集 |
| **配置方式** | `VITE_APP_ICON_OFFLINE=false` 或不设置 | `VITE_APP_ICON_OFFLINE=true` |

### 使用建议

- ✅ **有网络环境**：使用在线模式（默认），减小打包体积
- ✅ **内网/离线环境**：启用离线模式，确保图标正常显示
- ✅ **按需加载**：离线模式下只预加载常用图标集，避免打包过大
- ✅ **自定义图标**：使用本地 SVG 图标（`svg:` 前缀），始终离线可用

## ❌ 禁止使用的方式

```vue
<!-- ❌ 错误：不要直接引入 @ant-design/icons-vue -->
<script lang="ts" setup>
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons-vue';
</script>

<template>
  <ArrowLeftOutlined />
  <PlusOutlined />
</template>

<!-- ❌ 错误：不要使用 img 标签引入本地图片 -->
<template>
  <img src="./icon.png" />
</template>
```

## ✅ 正确示例

### 列表页工具栏按钮

```vue
<script lang="ts" setup>
import { TableAction } from '#/components/table-action';

const handleAdd = () => {};
</script>

<template>
  <Grid>
    <template #toolbar-buttons>
      <TableAction
        :actions="[
          {
            label: '新增',
            type: 'primary',
            icon: 'ant-design:plus-outlined',
            auth: ['admin', 'sys:user:save'],
            onClick: handleAdd,
          },
        ]"
      />
    </template>
  </Grid>
</template>
```

### 返回按钮

```vue
<script lang="ts" setup>
import { Button } from 'ant-design-vue';
import { Icon } from '#/components/icon';
import { useRouter } from 'vue-router';

const router = useRouter();
const handleBack = () => {
  router.push('/demo/form-examples/index');
};
</script>

<template>
  <Page auto-content-height title="表单示例">
    <template #extra>
      <Button @click="handleBack">
        <Icon icon="ant-design:arrow-left-outlined" />
        返回
      </Button>
    </template>
  </Page>
</template>
```

### 菜单图标

```typescript
// 路由配置中
{
  meta: {
    icon: 'ant-design:user-outlined',
    title: '用户管理',
  },
  name: 'sys:user',
  path: '/sys/user/index',
}
```

## 📋 Icon 组件属性

| 属性     | 类型               | 默认值   | 说明                             |
| -------- | ------------------ | -------- | -------------------------------- |
| **icon** | `string`           | `''`     | Iconify 图标名称或 HTTP 图片地址 |
| **size** | `string \| number` | `'16px'` | 图标尺寸                         |

## 🔧 高级用法

### 使用 HTTP 图片

```vue
<template>
  <!-- 支持 HTTP 图片地址 -->
  <Icon icon="https://example.com/icon.png" size="24" />
</template>
```

### 动态图标

```vue
<script lang="ts" setup>
import { ref } from 'vue';
import { Icon } from '#/components/icon';

const icon = ref('ant-design:home-outlined');

const changeIcon = () => {
  icon.value =
    icon.value === 'ant-design:home-outlined'
      ? 'ant-design:setting-outlined'
      : 'ant-design:home-outlined';
};
</script>

<template>
  <Icon :icon="icon" size="20" />
</template>
```

## 📊 路由配置中的图标

```typescript
{
  meta: {
    icon: 'ant-design:setting-outlined',  // ✅ 正确
    title: '系统设置',
    order: 100,
    perms: ['admin'],
    component: 'BasicLayout',
  },
  name: 'sys',
  path: '/sys',
  component: BasicLayout,
}
```

## ✅ 检查清单

使用图标时，检查以下项：

- [ ] 使用 `import { Icon } from '#/components/icon'`
- [ ] 不使用 `@ant-design/icons-vue`
- [ ] 图标格式正确（`图标集:图标名称`）
- [ ] 本地 SVG 图标使用 `svg:` 前缀
- [ ] 尺寸设置合理（默认 16px）
- [ ] 按钮中的图标与文字对齐

## 📝 总结

| 场景            | 使用方式                                      |
| --------------- | --------------------------------------------- |
| **Vue 模板**    | `<Icon icon="ant-design:xxx" />`              |
| **本地 SVG**    | `<Icon icon="svg:xxx" />`                     |
| **TableAction** | `icon: 'ant-design:xxx'` 或 `icon: 'svg:xxx'` |
| **路由 meta**   | `icon: 'ant-design:xxx'` 或 `icon: 'svg:xxx'` |
| **引入方式**    | `import { Icon } from '#/components/icon'`    |
| **禁止使用**    | `@ant-design/icons-vue`                       |
