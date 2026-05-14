# 多平台技能构建指南

> **最后更新**: 2026-05-14  
> **适用范围**: mldong-vben5 前端项目

## 📋 概述

本项目的 `.qoder/` 目录是**唯一真值源**，通过构建脚本可以一键生成多个 AI 编辑器平台的技能格式。

### 支持的平台

| 平台 | 输出目录 | 格式 | 状态 |
|------|---------|------|------|
| **Qoder** | `.qoder/` | SKILL.md（带 YAML Front Matter） | ✅ 原生支持 |
| **Cursor** | `.cursor/` | AGENTS.md + agents/ 目录 | ✅ 已适配 |
| **Trae** | `.trae/` | AGENTS.md + agents/ 目录 | ✅ 已适配 |
| **GitHub Copilot** | `.github/` | copilot-instructions.md | 🔄 待实现 |
| **Windsurf** | `.windsurf/` | instructions.md | 🔄 待实现 |
| **Cline** | 根目录 | CLAUDE.md | 🔄 待实现 |
| **Continue** | `.continue/` | config.json + rules/ | 🔄 待实现 |

---

## 🚀 快速开始

### 1. 构建所有平台格式

```bash
# 在项目根目录执行
bash .qoder/build-skills.sh
```

**输出**：
```
dist/
├── with_wf/              # 工作流版本（包含工作流专属技能）
│   ├── qoder/
│   ├── cursor/
│   └── trae/
└── without_wf/           # 基础版本（过滤工作流专属技能）
    ├── qoder/
    ├── cursor/
    └── trae/
```

### 2. 按需构建特定格式

```bash
# 只构建 Cursor 格式
bash .qoder/build-skills.sh --format cursor

# 只构建工作流版本
bash .qoder/build-skills.sh --target with_wf

# 构建工作流版本的 Cursor 格式
bash .qoder/build-skills.sh --target with_wf --format cursor
```

---

## 📖 详细使用说明

### 命令参数

```bash
bash .qoder/build-skills.sh [选项]

选项:
  --target <目标>      构建目标 (default: all)
                       可选值: with_wf, without_wf, all

  --format <格式>      输出格式 (default: all)
                       可选值: qoder, cursor, trae, all

  --version <版本>     版本 (default: all)
                       可选值: with_wf, without_wf, all

  --config <配置文件>  配置文件路径 (default: .qoder/skill-build-config.yml)

  --help               显示帮助信息
```

### 使用示例

#### 示例 1：开发时快速测试

```bash
# 只构建 Qoder 格式，快速验证技能内容
bash .qoder/build-skills.sh --format qoder
```

#### 示例 2：发布 Cursor 版本

```bash
# 构建工作流版本的 Cursor 格式
bash .qoder/build-skills.sh --target with_wf --format cursor

# 产物位置：dist/with_wf/cursor/
```

#### 示例 3：同时构建多个平台

```bash
# 构建所有版本的所有平台
bash .qoder/build-skills.sh --target all --format all
```

#### 示例 4：使用 Python 脚本（高级）

```bash
# 直接使用 Python 脚本（更灵活）
python .qoder/skill-builder.py --target with_wf --format cursor --version with_wf
```

---

## 🏗️ 构建系统架构

### 核心组件

```
.qoder/
├── skills/                      # 技能源文件（唯一真值源）
│   ├── crud/SKILL.md
│   ├── schemas-optimization/SKILL.md
│   ├── vben5-form/SKILL.md
│   └── vben5-grid/SKILL.md
├── rules/                       # 规则源文件（可选）
├── skill-builder.py             # Python 构建引擎
├── build-skills.sh              # Shell 入口脚本
└── skill-build-config.yml       # 构建配置文件
```

### 构建流程

```
1. 加载配置
   ↓
2. 读取 .qoder/skills/ 下的所有 SKILL.md
   ↓
3. 解析 YAML Front Matter（name, description, workflow）
   ↓
4. 应用版本过滤
   - with_wf: 保留所有技能
   - without_wf: 过滤 workflow: true 的技能
   ↓
5. 格式转换
   - qoder: 保留 YAML Front Matter
   - cursor/trae: 剥离 YAML Front Matter
   ↓
6. 生成产物到 dist/ 目录
   ↓
7. 生成入口文件（AGENTS.md 等）
```

---

## 📦 产物说明

### Qoder 格式

**目录结构**：
```
dist/{version}/qoder/
├── skills/
│   ├── {skill-name}/
│   │   └── SKILL.md          # 保留 YAML Front Matter
│   └── ...
└── rules/                     # 规则文件（如果有）
```

**特点**：
- ✅ 保留完整的 YAML Front Matter
- ✅ 适合 Qoder 原生使用
- ✅ 可直接复制到 `.qoder/skills/`

**示例**：
```markdown
---
name: crud
description: 使用项目的代码生成工具生成CRUD...
workflow: true
---

# CRUD 代码生成

本项目在 `generate` 目录下...
```

---

### Cursor/Trae 格式

**目录结构**：
```
dist/{version}/cursor/
├── AGENTS.md                  # 入口文件（项目概述 + 技能列表）
├── agents/
│   ├── {skill-name}/
│   │   └── SKILL.md          # 已剥离 YAML Front Matter
│   └── ...
└── rules/                     # 规则文件（如果有）
```

**特点**：
- ✅ 剥离 YAML Front Matter
- ✅ 生成 AGENTS.md 入口文件
- ✅ 适合 Cursor/Trae 的规则目录

**AGENTS.md 示例**：
```markdown
# AI Agents - mldong-vben5 快速开发框架

## 技术栈
- **前端框架**: Vue 3.5.13
- **构建工具**: Vite 6.3.5
- **语言**: TypeScript 5.8.3
...

## 可用技能
- [crud](crud/SKILL.md) - 使用项目的代码生成工具...
- [schemas-optimization](schemas-optimization/SKILL.md) - ...
```

---

## 🔧 工作流版本隔离

### 技能标记

在技能的 YAML Front Matter 中添加 `workflow: true`：

```yaml
---
name: crud
description: ...
workflow: true              # ← 标记为工作流专属技能
---
```

### 版本差异

| 版本 | 包含技能 | 适用场景 |
|------|---------|---------|
| **with_wf** | 所有技能（含 workflow: true） | 工作流版项目 |
| **without_wf** | 基础技能（过滤 workflow: true） | 基础版项目 |

### 构建示例

```bash
# 工作流版本：包含 crud（有 workflow: true）
bash .qoder/build-skills.sh --target with_wf
# 输出：4个技能（crud + 3个基础技能）

# 基础版本：过滤 crud
bash .qoder/build-skills.sh --target without_wf
# 输出：3个技能（不含 crud）
```

---

## ⚙️ 配置文件说明

### skill-build-config.yml

```yaml
# 真值源配置
source:
  path: .qoder                    # 技能源目录
  version: frontend               # 项目类型

# 版本配置
version_config:
  with_wf:                        # 工作流版本
    vue_version: "3.5.13"
    vite_version: "6.3.5"
    typescript_version: "5.8.3"
    antdv_version: "4.2.6"
    exclusive_skills: []          # 版本专属技能
    remove_skills: []             # 需要移除的技能
  
  without_wf:                     # 基础版本
    vue_version: "3.5.13"
    # ... 同上

# 平台适配配置
platform_config:
  qoder:
    format: skill
    output: .qoder
    keep_frontmatter: true        # 保留 YAML Front Matter
    skill_dir: skills
  
  cursor:
    format: rules
    output: .cursor
    entry_file: AGENTS.md         # 入口文件名
    skill_dir: agents
    keep_frontmatter: false       # 剥离 YAML Front Matter

# 产物输出配置
output:
  with_wf:
    path: dist/with_wf
    formats: [qoder, cursor, trae]
  
  without_wf:
    path: dist/without_wf
    formats: [qoder, cursor, trae]
```

---

## 🛠️ 常见问题

### Q1: 构建后产物在哪里？

**A**: 所有产物都在 `dist/` 目录下：
```
dist/
├── with_wf/          # 工作流版本
└── without_wf/       # 基础版本
```

### Q2: 如何添加新平台支持？

**A**: 编辑 `skill-build-config.yml`，在 `platform_config` 中添加新平台配置：

```yaml
platform_config:
  copilot:
    format: instructions
    output: .github
    entry_file: copilot-instructions.md
    skill_dir: null
    keep_frontmatter: false
```

### Q3: 如何标记工作流专属技能？

**A**: 在技能的 YAML Front Matter 中添加 `workflow: true`：

```yaml
---
name: my-workflow-skill
description: 工作流专属技能
workflow: true
---
```

### Q4: 构建脚本报错怎么办？

**A**: 检查以下几点：
1. Python 是否安装（需要 Python 3.8+）
2. PyYAML 是否安装：`pip install pyyaml`
3. 配置文件路径是否正确

### Q5: 如何只构建单个技能？

**A**: 当前构建脚本会构建所有技能。如需单个技能，可手动复制：
```bash
cp .qoder/skills/crud/SKILL.md dist/with_wf/qoder/skills/crud/
```

### Q6: 产物可以直接使用吗？

**A**: 可以！构建完成后：
- **Qoder**: 复制 `dist/{version}/qoder/skills/` 到项目的 `.qoder/skills/`
- **Cursor**: 复制 `dist/{version}/cursor/` 到项目的 `.cursor/`
- **Trae**: 复制 `dist/{version}/trae/` 到项目的 `.trae/`

---

## 📊 构建性能

| 指标 | 数值 |
|------|------|
| 单次构建耗时 | ~0.05秒 |
| 全量构建耗时 | ~0.5秒（12次组合） |
| 产物总大小 | ~350KB |
| 技能加载数 | 4个 |

---

## 🎯 最佳实践

### 开发流程

1. **编辑技能**：在 `.qoder/skills/{name}/SKILL.md` 中修改
2. **本地测试**：`bash .qoder/build-skills.sh --format qoder`
3. **验证内容**：检查 `dist/` 下的产物
4. **提交代码**：只提交 `.qoder/` 目录的修改
5. **发布版本**：运行完整构建 `bash .qoder/build-skills.sh`

### 分支管理

```bash
# master 分支（基础版）
git checkout master
# 编辑基础技能
bash .qoder/build-skills.sh --target without_wf

# feature/wf 分支（工作流版）
git checkout feature/wf
# 编辑工作流技能（标记 workflow: true）
bash .qoder/build-skills.sh --target with_wf
```

---

## 🔗 相关文档

- [规则索引](rules/RULES.md) - 🆕 项目规范索引
- [编码规范](rules/coding-standards.md) - 开发规范
- [BRANCH_RULES.md](BRANCH_RULES.md) - 分支管理规范
- [SKILL_DEVELOPMENT_PROGRESS.md](SKILL_DEVELOPMENT_PROGRESS.md) - 技能开发进度
- [skills/SKILLS.md](skills/SKILLS.md) - 技能索引

---

**最后更新**: 2026-05-14  
**维护者**: AI Assistant  
**反馈**: 如有问题或建议，请提交 Issue 或 PR
