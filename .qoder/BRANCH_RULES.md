# mldong-vben5 分支管理规范

> ⚠️ **重要**：本文档定义了 master 和 feature/wf 分支的协作规范，**所有开发者必须遵守**，以避免合并冲突。

## 📊 分支架构

```
master (基础版)
  ├── 前端基础技能（4个核心技能）
  ├── SKILL_DEVELOPMENT_PROGRESS.md
  └── 构建脚本和配置
  
feature/wf (工作流版)
  ├── 前端基础技能（从 master 合并）
  ├── 工作流专属技能（如 workflow）
  ├── SKILL_DEVELOPMENT_PROGRESS.md（从 master 合并）
  └── SKILL_WF_PROGRESS.md（工作流专属进度）
```

## 🎯 分支职责

### master 分支（基础版）

**维护内容**：
- ✅ 前端基础技能（crud、schemas-optimization、vben5-form、vben5-grid）
- ✅ `SKILL_DEVELOPMENT_PROGRESS.md`（基础版进度）
- ✅ 构建脚本（`skill-builder.py`、`build-skills.sh`）
- ✅ 配置文件（`skill-build-config.yml`）

**不维护**：
- ❌ 工作流专属技能
- ❌ `SKILL_WF_PROGRESS.md`

### feature/wf 分支（工作流版）

**维护内容**：
- ✅ 前端基础技能（从 master 合并，不直接修改）
- ✅ 工作流专属技能（如 `workflow` 技能）
- ✅ `SKILL_WF_PROGRESS.md`（工作流版进度）
- ✅ 构建脚本和配置（从 master 合并）

**不维护**：
- ❌ 不直接修改基础技能（除非是 bug 修复，然后提交 PR 到 master）
- ❌ 不修改 `SKILL_DEVELOPMENT_PROGRESS.md` 中的工作流相关内容

## 📝 更新规范

### 场景 1：更新前端技能

**示例**：修改 crud 技能文档

```bash
# 1. 在 master 分支操作
git checkout master
vim .qoder/skills/crud/SKILL.md
git add .qoder/skills/crud/
git commit -m "更新crud技能"
git push

# 2. 在 feature/wf 分支同步
git checkout feature/wf
git merge master  # 自动合并，无冲突
git push
```

**修改文件**：
- ✅ `SKILL_DEVELOPMENT_PROGRESS.md`（在 master 分支）
- ❌ 不要修改 `SKILL_WF_PROGRESS.md`

### 场景 2：添加工作流技能

**示例**：创建 workflow 技能

```bash
# 在 feature/wf 分支操作
git checkout feature/wf
mkdir .qoder/skills/workflow
vim .qoder/skills/workflow/SKILL.md
vim SKILL_WF_PROGRESS.md  # 更新工作流进度
git add .qoder/skills/workflow/
git add SKILL_WF_PROGRESS.md
git commit -m "添加工作流技能"
git push
```

**修改文件**：
- ✅ `SKILL_WF_PROGRESS.md`
- ❌ **严禁**修改 `SKILL_DEVELOPMENT_PROGRESS.md`

### 场景 3：更新构建脚本

**示例**：修改 skill-builder.py

```bash
# 1. 在 master 分支操作
git checkout master
vim .qoder/skill-builder.py
git add .qoder/skill-builder.py
git commit -m "优化构建脚本"
git push

# 2. 在 feature/wf 分支同步
git checkout feature/wf
git merge master  # 自动合并
git push
```

## ⚠️ 冲突避免规则

### 规则 1：进度文档分离

| 文件 | 维护分支 | 说明 |
|------|---------|------|
| `SKILL_DEVELOPMENT_PROGRESS.md` | master | 基础版进度，包含所有前端技能的更新 |
| `SKILL_WF_PROGRESS.md` | feature/wf | 工作流版进度，只包含工作流专属技能的更新 |

**严禁行为**：
- ❌ 在 feature/wf 分支修改 `SKILL_DEVELOPMENT_PROGRESS.md` 添加工作流相关内容
- ❌ 在 master 分支修改 `SKILL_WF_PROGRESS.md`

### 规则 2：技能文件归属

| 技能类型 | 维护位置 | 示例 |
|---------|---------|------|
| 前端基础技能 | master 分支 | crud、schemas-optimization、vben5-form、vben5-grid |
| 工作流技能 | feature/wf 分支 | workflow（待创建） |

**工作流技能标识**：
```yaml
---
name: workflow
description: 工作流引擎使用指南
workflow: true    # ← 标记为工作流专属技能
---
```

### 规则 3：合并流程

```bash
# 定期从 master 同步到 feature/wf
git checkout feature/wf
git merge master
# 解决冲突（如果有）
git push
```

**冲突处理原则**：
- 如果 `SKILL_DEVELOPMENT_PROGRESS.md` 冲突 → 优先保留 master 的版本
- 如果技能文件冲突 → 检查是否在错误的分支修改了文件

## 🔍 检查清单

### 提交前检查

**在 master 分支**：
- [ ] 只修改了前端基础技能？
- [ ] 更新了 `SKILL_DEVELOPMENT_PROGRESS.md`？
- [ ] 没有修改 `SKILL_WF_PROGRESS.md`？

**在 feature/wf 分支**：
- [ ] 工作流技能更新只修改了 `SKILL_WF_PROGRESS.md`？
- [ ] 没有修改 `SKILL_DEVELOPMENT_PROGRESS.md` 中的工作流内容？
- [ ] 基础技能更新通过 `git merge master` 同步？

### 合并前检查

```bash
# 在 feature/wf 分支
git merge master --no-commit --no-ff
git status  # 检查冲突文件
# 如果有 SKILL_DEVELOPMENT_PROGRESS.md 冲突，优先保留 master 版本
git merge --continue
```

## 📖 相关文档

- [SKILL_DEVELOPMENT_PROGRESS.md](SKILL_DEVELOPMENT_PROGRESS.md) - 基础版进度
- [SKILL_WF_PROGRESS.md](SKILL_WF_PROGRESS.md) - 工作流版进度
- [SKILLS.md](skills/SKILLS.md) - 技能索引

## 📅 更新历史

| 日期 | 更新内容 | 作者 |
|------|---------|------|
| 2026-05-14 | 初始创建分支管理规范 | AI |

---

**⚠️ 重要提醒**：
- 本文档是**强制规范**，所有开发者必须遵守
- 违反此规范将导致合并冲突，影响开发效率
- 如有疑问，请在提交前查阅本文档或询问团队成员
