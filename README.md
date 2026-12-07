# mldong-vben5

基于 Vben 5 的快速开发框架前端工程，提供多 UI 库与动态路由权限，并以项目模板规范 + AI 技能库驱动页面开发。

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE) ![Vue](https://img.shields.io/badge/Vue-3-42b883?logo=vue.js&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white) ![Node](https://img.shields.io/badge/node-22.x%20%2F%2024.x-339933?logo=node.js&logoColor=white) [![Gitee Stars](https://img.shields.io/badge/Gitee%20Stars-140-c71d23?logo=gitee&logoColor=white)](https://gitee.com/mldong/mldong-vben5)

[官网](https://www.mldong.com) · [项目文档](https://doc.mldong.com/mldong/front-pro/pro-explain.html) · [Jeeflow 文档](https://jeeflow-doc.mldong.com) · 在线演示：[antd](https://antd-vben5.mldong.com/) / [antdv-next](https://antdv-next-vben5.mldong.com/) / [ele](https://ele-vben5.mldong.com/) / [naive](https://naive-vben5.mldong.com/) / [tdesign](https://tdesign-vben5.mldong.com/) · [学习视频](https://www.bilibili.com/cheese/play/ep1171719) · [视频目录](./VIDEO-LINKS.md) · 测试账号 `admin/123456`

## 项目状态

| 项目 | 说明 |
| --- | --- |
| 演示版本 | 完整功能演示以 antd 版为准 |
| 开源范围 | 当前开源内容为系统设置模块与在线开发模块 |
| 工作流模块 | 暂未开源，如需获取模块或了解更多信息请[联系作者](https://www.mldong.com/#profile)；工作流设计器已开源，见 [mldong-flow-designer-plus](https://gitee.com/mldong/flow-designer) |

## 特性

- **最新技术栈**：基于 Vue 3、Vite 与 TypeScript 开发
- **多 UI 版本**：antd、antdv-next、Element Plus、Naive UI、TDesign
- **主题与国际化**：内置多套主题色彩与完整的国际化方案，支持自定义主题
- **权限**：动态路由权限生成，支持组件、API 与指令三种按钮级权限
- **AI 原生开发**：不依赖后端元数据接口，按项目模板规范由 AI 直接产出列表、表单、详情、路由与权限代码
- **AI 技能库**：内置 `.qoder` 技能与规则，覆盖 CRUD、表单、表格、路由等场景
- **工程化**：pnpm + Turbo 的 monorepo 结构，集成 lint、typecheck 与测试

## 技术栈

- 核心框架：Vue 3、Vite、TypeScript
- 状态与路由：Pinia、Vue Router
- UI 组件库：Ant Design Vue、Ant Design Vue Next、Element Plus、Naive UI、TDesign
- 样式与工程化：Tailwind CSS、SCSS、pnpm、Turbo、Vitest、Playwright
- 接口 Mock：Nitro Mock（apps/backend-mock）

## 快速开始

**1. 获取代码**

```bash
git clone https://gitee.com/mldong/mldong-vben5.git
cd mldong-vben5
```

**2. 安装依赖**：要求 Node.js `^22.18.0 || ^24.0.0`、pnpm `>=10.0.0`。

```bash
corepack enable
pnpm install
```

**3. 配置接口代理**：默认接口指向 Apifox 云 Mock；联调后端时修改 `apps/web-antd/vite.config.ts` 中 `proxy['/api'].target` 为实际接口地址。

**4. 启动开发服务**

```bash
pnpm dev:antd       # antd 版
pnpm dev:antdv-next # Ant Design Vue Next 版
pnpm dev:ele        # Element Plus 版
pnpm dev:naive      # Naive UI 版
pnpm dev:tdesign    # TDesign 版
```

**5. 访问应用**：antd 版默认地址为 <http://localhost:5666>，端口由 `apps/web-antd/.env` 中的 `VITE_PORT` 决定。

**6. 打包**

```bash
pnpm build:antd
pnpm build:antdv-next
pnpm build:ele
pnpm build:naive
pnpm build:tdesign
```

## AI 技能与规则库

`.qoder/` 内置的技能与规则是本项目“模板规范 + AI 生成”主线的支撑：AI 编辑器按项目规范直接产出页面、路由与接口代码，无需先维护后端元数据。

| 技能 | 说明 |
| --- | --- |
| crud | 按真实接口契约生成列表、表单、详情与路由权限 |
| schemas-optimization | 按字段契约优化表格、搜索与表单配置 |
| vben5-form | Vben5 表单组件与布局指南 |
| vben5-grid | Vben5 表格与搜索表单指南 |

Qoder 编辑器会自动加载 `.qoder/` 下的技能与规则；其他 AI 编辑器可先让其阅读 `.qoder/skills/` 与 `.qoder/rules/`，或执行 `bash .qoder/build-skills.sh --format cursor|trae|all` 转换格式。详见 [SKILLS.md](.qoder/skills/SKILLS.md) 与 [RULES.md](.qoder/rules/RULES.md)。

## 文档

- 在线文档：<https://doc.mldong.com/mldong/front-pro/pro-explain.html>；更多使用说明见该文档
- 仓库内 `docs/` 为文档站源码，可使用 `pnpm dev:docs` 本地预览

## 目录结构

```text
apps/           # 应用：web-antd、web-antdv-next、web-ele、web-naive、web-tdesign、backend-mock
packages/       # 公共包：@core、effects、stores、locales、utils 等
internal/       # 工程配置：vite-config、lint-configs、tsconfig、tailwind-config
docs/           # 文档站源码
generate/       # 可选：前端代码生成器（旧版方式）
playground/     # 组件与示例演练场
scripts/        # 构建、部署、发布脚本
__tests__/      # 端到端测试
.qoder/         # AI 技能与规则库
.github/        # Issue/PR 模板与 CI 工作流
```

## 相关项目

- [配套后端-Java 版](https://gitee.com/mldong/mldong)
- [配套后端-Flask 版](https://gitee.com/mldong666/mldong-python)
- [配套后端-FastAPI 版](https://gitee.com/mldong/mldong-fastapi)
- [配套后端-NestJS 版](https://gitee.com/mldong/mldong-nestjs)
- [配套后端-Koa 版](https://gitee.com/mldong/mldong-koa)
- [配套后端-GoFrame 版](https://gitee.com/mldong/mldong-goframe)
- [工作流设计器](https://gitee.com/mldong/flow-designer)
- [mldong 官网](https://www.mldong.com)：mldong 官方站点，介绍 jeeflow 多语言工作流引擎及配套的 mldong 快速开发框架。
- [Jeeflow 文档](https://jeeflow-doc.mldong.com)：jeeflow 工作流引擎（多语言实现）文档站；本仓库 `feature/wf` 分支的工作流模块涉及 jeeflow 后端对接。

## 贡献

欢迎提交 Issue 或 Pull Request：[Gitee Issues](https://gitee.com/mldong/mldong-vben5/issues)。

Pull Request 流程：

1. Fork 代码
2. 创建分支：`git checkout -b feature/xxxx`
3. 提交修改：`git commit -am 'feat(function): add xxxxx'`
4. 推送分支：`git push origin feature/xxxx`
5. 提交 Pull Request

提交信息遵循 Angular 规范，详见 [.github/commit-convention.md](.github/commit-convention.md)；完整贡献指南见 [.github/contributing.md](.github/contributing.md)。

## License

[MIT](./LICENSE)，基于 Vben Admin 二次开发。

旧版方式：仓库内仍保留前端代码生成器（`generate/`，可选工具），使用说明见 [在线文档](https://doc.mldong.com/mldong/front-pro/pro-explain.html)。
