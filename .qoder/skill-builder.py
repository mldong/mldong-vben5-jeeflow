#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
mldong-vben5 技能规则库构建脚本
单一真值源，多版本差异化构建
支持：Qoder, Cursor, Trae, Copilot, Windsurf 等多平台

## 分支管理规范
- master 分支（基础版）：维护前端基础技能和 SKILL_DEVELOPMENT_PROGRESS.md
- feature/wf 分支（工作流版）：包含前端基础技能 + 工作流专属技能，维护 SKILL_WF_PROGRESS.md
- 合并规范：
  - 前端基础技能更新 → 只修改 SKILL_DEVELOPMENT_PROGRESS.md（在 master 分支）
  - 工作流技能更新 → 只修改 SKILL_WF_PROGRESS.md（在 feature/wf 分支）
  - 严禁在 feature/wf 分支修改 SKILL_DEVELOPMENT_PROGRESS.md 中的工作流相关内容
  - 通过 git merge master 同步基础技能，避免冲突
"""

import os
import re
import yaml
import shutil
import argparse
import logging
from pathlib import Path
from datetime import datetime
from typing import Dict, List, Optional, Tuple

# 配置日志
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


class SkillBuilder:
    """技能构建器"""
    
    def __init__(self, config_path: str = '.qoder/skill-build-config.yml'):
        """初始化构建器"""
        self.config_path = Path(config_path)
        self.config = self._load_config()
        self.source_path = Path(self.config['source']['path'])
        
        logger.info(f"配置加载成功: {self.config_path}")
        logger.info(f"真值源路径: {self.source_path}")
    
    def _load_config(self) -> Dict:
        """加载配置文件"""
        if not self.config_path.exists():
            raise FileNotFoundError(f"配置文件不存在: {self.config_path}")
        
        with open(self.config_path, 'r', encoding='utf-8') as f:
            return yaml.safe_load(f)
    
    def build(self, target: str = 'all', format: str = 'all', version: str = 'all'):
        """主构建流程"""
        logger.info("=" * 60)
        logger.info("开始构建技能规则库")
        logger.info("=" * 60)
        
        # 解析目标
        targets = self._parse_targets(target)
        formats = self._parse_formats(format)
        versions = self._parse_versions(version)
        
        # 构建每个组合
        for t in targets:
            for f in formats:
                for v in versions:
                    self._build_target(t, f, v)
        
        logger.info("=" * 60)
        logger.info("✅ 构建完成！")
        logger.info("=" * 60)
    
    def _parse_targets(self, target: str) -> List[str]:
        """解析目标参数"""
        if target == 'all':
            return ['with_wf', 'without_wf']
        return [target]
    
    def _parse_formats(self, format: str) -> List[str]:
        """解析格式参数"""
        if format == 'all':
            return ['qoder', 'cursor', 'trae']
        # 支持逗号分隔的多个格式
        return [f.strip() for f in format.split(',')]
    
    def _parse_versions(self, version: str) -> List[str]:
        """解析版本参数"""
        if version == 'all':
            return ['with_wf', 'without_wf']
        return [version]
    
    def _build_target(self, target: str, format: str, version: str):
        """构建特定目标"""
        logger.info(f"\n🔨 构建: target={target}, format={format}, version={version}")
        
        # 1. 加载技能文件
        skills = self._load_skills()
        rules = self._load_rules()
        
        # 2. 应用模块过滤（非工作流版本）
        if target == 'without_wf':
            skills = self._apply_module_filter(skills)
        
        # 3. 应用版本配置
        if version in ['with_wf', 'without_wf']:
            skills = self._apply_version_config(skills, version)
            rules = self._apply_version_config_rules(rules, version)
        
        # 4. 格式转换
        if format in [
            'qoder', 'cursor', 'trae',
            'copilot', 'windsurf', 'cline'
        ]:
            skills = self._convert_to_platform_format(skills, format)
            rules = self._convert_rules_to_platform_format(rules, format)
        
        # 5. 输出产物
        output_path = self._get_output_path(target, format, version)
        self._write_skills(skills, output_path, format)
        self._write_rules(rules, output_path, format)
        
        # 6. 生成入口文件（如果需要）
        if format in ['cursor', 'trae', 'copilot', 'windsurf', 'cline']:
            self._generate_entry_file(skills, rules, output_path, format)
        
        logger.info(f"✅ 构建成功: {output_path}")
    
    def _load_skills(self) -> List[Dict]:
        """加载所有技能文件"""
        skills = []
        skills_dir = self.source_path / 'skills'
        
        if not skills_dir.exists():
            logger.warning(f"技能目录不存在: {skills_dir}")
            return skills
        
        for skill_dir in sorted(skills_dir.iterdir()):
            if skill_dir.is_dir():
                skill_file = skill_dir / 'SKILL.md'
                if skill_file.exists():
                    content = skill_file.read_text(encoding='utf-8')
                    metadata, body = self._parse_frontmatter(content)
                    
                    skills.append({
                        'name': skill_dir.name,
                        'path': skill_file,
                        'content': content,
                        'body': body,
                        'metadata': metadata
                    })
                    logger.debug(f"加载技能: {skill_dir.name}")
        
        logger.info(f"已加载 {len(skills)} 个技能文件")
        return skills
    
    def _apply_module_filter(self, skills: List[Dict]) -> List[Dict]:
        """应用模块过滤"""
        filter_config = self.config.get('module_filter', {})
        exclude_skills = filter_config.get('exclude_skills', [])
        
        filtered = []
        for skill in skills:
            if skill['name'] not in exclude_skills:
                filtered.append(skill)
            else:
                logger.info(f"过滤技能: {skill['name']}")
        
        return filtered
    
    def _load_rules(self) -> List[Dict]:
        """加载所有规则文件"""
        rules = []
        rules_dir = self.source_path / 'rules'
        
        if not rules_dir.exists():
            logger.warning(f"规则目录不存在: {rules_dir}")
            return rules
        
        for rule_file in sorted(rules_dir.iterdir()):
            if rule_file.is_file() and rule_file.suffix == '.md':
                content = rule_file.read_text(encoding='utf-8')
                rules.append({
                    'name': rule_file.stem,
                    'path': rule_file,
                    'content': content
                })
                logger.debug(f"加载规则: {rule_file.name}")
        
        logger.info(f"已加载 {len(rules)} 个规则文件")
        return rules
    
    def _parse_frontmatter(self, content: str) -> Tuple[Dict, str]:
        """解析 YAML Front Matter"""
        match = re.match(r'^---\n(.*?)\n---\n(.*)', content, re.DOTALL)
        
        if match:
            try:
                metadata = yaml.safe_load(match.group(1))
                body = match.group(2)
                return metadata or {}, body
            except yaml.YAMLError as e:
                logger.warning(f"YAML 解析失败: {e}")
                return {}, content
        else:
            return {}, content
    
    def _apply_version_config(self, skills: List[Dict], version: str) -> List[Dict]:
        """应用版本配置"""
        version_config = self.config.get('version_config', {}).get(version, {})
        remove_skills = version_config.get('remove_skills', [])
        content_replacements = version_config.get('content_replacements', {})
        
        filtered = []
        for skill in skills:
            # 检查是否需要移除
            if skill['name'] in remove_skills:
                logger.info(f"移除技能（版本 {version}）: {skill['name']}")
                continue
            
            # 非工作流版本：过滤掉需要工作流模块的技能
            if version == 'without_wf':
                workflow = skill.get('metadata', {}).get('workflow', False)
                if workflow:
                    logger.info(f"过滤工作流技能（非工作流版本）: {skill['name']}")
                    continue
            
            # 应用内容替换
            if content_replacements:
                content = skill['content']
                for old, new in content_replacements.items():
                    content = content.replace(old, new)
                skill['content'] = content
                _, skill['body'] = self._parse_frontmatter(content)
            
            filtered.append(skill)
        
        # 添加专属技能
        exclusive_skills = version_config.get('exclusive_skills', [])
        for exclusive in exclusive_skills:
            exclusive_file = self.source_path / f'skills-exclusive/{version}/{exclusive}/SKILL.md'
            if exclusive_file.exists():
                content = exclusive_file.read_text(encoding='utf-8')
                metadata, body = self._parse_frontmatter(content)
                filtered.append({
                    'name': exclusive,
                    'path': exclusive_file,
                    'content': content,
                    'body': body,
                    'metadata': metadata
                })
                logger.info(f"添加专属技能（版本 {version}）: {exclusive}")
        
        return filtered
    
    def _apply_version_config_rules(self, rules: List[Dict], version: str) -> List[Dict]:
        """应用版本配置到规则文件"""
        version_config = self.config.get('version_config', {}).get(version, {})
        content_replacements = version_config.get('content_replacements', {})
        
        for rule in rules:
            if content_replacements:
                content = rule['content']
                for old, new in content_replacements.items():
                    content = content.replace(old, new)
                rule['content'] = content
        
        return rules
    
    def _convert_to_platform_format(self, skills: List[Dict], platform: str) -> List[Dict]:
        """转换为平台特定格式"""
        platform_config = self.config.get('platform_config', {}).get(platform, {})
        keep_frontmatter = platform_config.get('keep_frontmatter', False)
        
        for skill in skills:
            # Qoder 使用 trigger 字段
            if platform == 'qoder':
                skill['content'] = self._convert_to_qoder_format(skill)
            # Cursor 使用 MDC 格式
            elif platform == 'cursor':
                skill['content'] = self._convert_to_mdc(skill, platform_config)
            # Trae 使用 .md 格式 + alwaysApply
            elif platform == 'trae':
                skill['content'] = self._convert_to_trae_format(skill, platform_config)
            elif not keep_frontmatter:
                # 其他平台：剥离 YAML Front Matter
                skill['content'] = skill['body']
        
        return skills
    
    def _convert_to_trae_format(self, skill: Dict, platform_config: Dict) -> str:
        """转换为 Trae 的 .md 格式（支持 alwaysApply）"""
        metadata = skill.get('metadata', {})
        body = skill.get('body', skill['content'])
        mdc_config = platform_config.get('mdc_config', {})
        
        # 构建 Trae Front Matter
        desc = metadata.get('description', skill['name'])
        if metadata.get('workflow', False):
            desc = f"[工作流] {desc}"
        
        trae_frontmatter = {
            'alwaysApply': mdc_config.get('alwaysApply', False),
            'description': desc
        }
        
        # 生成 YAML
        import yaml
        frontmatter_yaml = yaml.dump(
            trae_frontmatter,
            default_flow_style=False,
            allow_unicode=True
        ).strip()
        
        # 组合文件
        content = f"---\n{frontmatter_yaml}\n---\n\n{body}"
        
        return content
    
    def _convert_to_mdc(self, skill: Dict, platform_config: Dict) -> str:
        """转换为 Cursor 的 MDC 格式"""
        metadata = skill.get('metadata', {})
        body = skill.get('body', skill['content'])
        
        # 构建 MDC Front Matter（Cursor 标准格式）
        desc = metadata.get('description', skill['name'])
        if metadata.get('workflow', False):
            desc = f"[工作流] {desc}"
        
        mdc_frontmatter = {
            'name': skill['name'],
            'description': desc,
            'alwaysApply': True
        }
        
        # 生成 YAML
        import yaml
        frontmatter_yaml = yaml.dump(
            mdc_frontmatter,
            default_flow_style=False,
            allow_unicode=True
        ).strip()
        
        # 组合 MDC 文件
        mdc_content = f"---\n{frontmatter_yaml}\n---\n\n{body}"
        
        return mdc_content
    
    def _convert_to_qoder_format(self, skill: Dict) -> str:
        """转换为 Qoder 的格式（带 trigger 字段）"""
        metadata = skill.get('metadata', {})
        body = skill.get('body', skill['content'])
        
        # 去除原有的 YAML front matter
        if body.startswith('---'):
            body = body.split('---\n\n', 1)[-1] if '---\n\n' in body else body.split('---\n', 1)[-1] if '---\n' in body else body
        
        # Qoder 技能文件使用 trigger 字段控制触发方式
        # 技能文件默认使用 manual（手动触发）
        qoder_frontmatter = {
            'name': skill['name'],
            'description': metadata.get('description', skill['name']),
            'trigger': 'manual',
            'alwaysApply': False
        }
        
        # 生成 YAML
        import yaml
        frontmatter_yaml = yaml.dump(
            qoder_frontmatter,
            default_flow_style=False,
            allow_unicode=True
        ).strip()
        
        # 组合文件
        return f"---\n{frontmatter_yaml}\n---\n\n{body}"
    
    def _convert_rules_to_platform_format(self, rules: List[Dict], platform: str) -> List[Dict]:
        """转换规则文件为平台格式"""
        platform_config = self.config.get('platform_config', {}).get(platform, {})
        
        # Qoder 使用 trigger 字段
        if platform == 'qoder':
            for rule in rules:
                rule['content'] = self._convert_rule_to_qoder(rule)
        # Cursor 使用 MDC 格式
        elif platform == 'cursor':
            for rule in rules:
                rule['content'] = self._convert_rule_to_mdc(rule)
        # Trae 使用 MD 格式
        elif platform == 'trae':
            for rule in rules:
                rule['content'] = self._convert_rule_to_trae(rule)
        
        return rules
    
    def _convert_rule_to_qoder(self, rule: Dict) -> str:
        """将规则转换为 Qoder 格式（保留 trigger 字段）"""
        content = rule['content']

        # 解析原有的 front matter
        source_frontmatter = {}
        body = content
        if content.startswith('---'):
            parts = content.split('---', 2)
            if len(parts) >= 3:
                try:
                    import yaml
                    source_frontmatter = yaml.safe_load(parts[1]) or {}
                    body = parts[2].lstrip('\n')
                except:
                    pass

        # 从源文件读取 trigger 类型，保留原始配置
        trigger = source_frontmatter.get('trigger', 'always_on')

        qoder_frontmatter = {
            'trigger': trigger,
            'alwaysApply': True if trigger == 'always_on' else False
        }

        # glob 类型：保留 glob 模式
        if trigger == 'glob' and 'glob' in source_frontmatter:
            qoder_frontmatter['glob'] = source_frontmatter['glob']

        # model_decision 类型：保留 description
        if trigger == 'model_decision' and 'description' in source_frontmatter:
            qoder_frontmatter['description'] = source_frontmatter['description']

        import yaml
        frontmatter_yaml = yaml.dump(
            qoder_frontmatter,
            default_flow_style=False,
            allow_unicode=True
        ).strip()

        # 组合文件
        return f"---\n{frontmatter_yaml}\n---\n\n{body}"
    
    def _convert_rule_to_mdc(self, rule: Dict) -> str:
        """将规则转换为 Cursor MDC 格式（根据 trigger 转换）"""
        content = rule['content']
        
        # 解析原有的 front matter
        frontmatter = {}
        body = content
        if content.startswith('---'):
            parts = content.split('---', 2)
            if len(parts) >= 3:
                try:
                    import yaml
                    frontmatter = yaml.safe_load(parts[1]) or {}
                    body = parts[2].lstrip('\n')
                except:
                    pass
        
        # 根据 trigger 字段转换为 alwaysApply
        trigger = frontmatter.pop('trigger', None)
        
        if trigger == 'always_on':
            frontmatter['alwaysApply'] = True
        elif trigger == 'manual':
            frontmatter['alwaysApply'] = False
        elif trigger == 'glob':
            frontmatter['alwaysApply'] = False
            # glob -> globs（单数转复数）
            if 'glob' in frontmatter:
                frontmatter['globs'] = frontmatter.pop('glob')
        elif trigger == 'model_decision':
            frontmatter['alwaysApply'] = False
            # description 字段保留
        else:
            # 默认手动触发
            if 'alwaysApply' not in frontmatter:
                frontmatter['alwaysApply'] = False
        
        # 生成 YAML
        import yaml
        frontmatter_yaml = yaml.dump(
            frontmatter,
            default_flow_style=False,
            allow_unicode=True
        ).strip()
        
        # 组合 MDC 文件
        return f"---\n{frontmatter_yaml}\n---\n\n{body}"
    
    def _convert_rule_to_trae(self, rule: Dict) -> str:
        """将规则转换为 Trae MD 格式（根据 trigger 转换）"""
        content = rule['content']
        
        # 解析原有的 front matter
        frontmatter = {}
        body = content
        if content.startswith('---'):
            parts = content.split('---', 2)
            if len(parts) >= 3:
                try:
                    import yaml
                    frontmatter = yaml.safe_load(parts[1]) or {}
                    body = parts[2].lstrip('\n')
                except:
                    pass
        
        # 根据 trigger 字段转换为 alwaysApply
        trigger = frontmatter.pop('trigger', None)
        
        if trigger == 'always_on':
            frontmatter['alwaysApply'] = True
        elif trigger == 'manual':
            frontmatter['alwaysApply'] = False
        elif trigger == 'glob':
            frontmatter['alwaysApply'] = False
            # glob -> globs（单数转复数）
            if 'glob' in frontmatter:
                frontmatter['globs'] = frontmatter.pop('glob')
        elif trigger == 'model_decision':
            frontmatter['alwaysApply'] = False
            # description 字段保留
        else:
            # 默认手动触发
            if 'alwaysApply' not in frontmatter:
                frontmatter['alwaysApply'] = False
        
        # 生成 YAML
        import yaml
        frontmatter_yaml = yaml.dump(
            frontmatter,
            default_flow_style=False,
            allow_unicode=True
        ).strip()
        
        # 组合 MD 文件
        return f"---\n{frontmatter_yaml}\n---\n\n{body}"
    
    def _get_output_path(self, target: str, format: str, version: str) -> Path:
        """获取输出路径"""
        output_config = self.config.get('output', {}).get(target, {})
        base_path = Path(output_config.get('path', 'dist'))
        
        return base_path / format
    
    def _write_skills(self, skills: List[Dict], output_path: Path, format: str):
        """写入技能文件"""
        platform_config = self.config.get('platform_config', {}).get(format, {})
        skill_dir = platform_config.get('skill_dir', 'skills')
        file_ext = platform_config.get('file_extension', '.md')
        
        if skill_dir:
            skills_output = output_path / skill_dir
        else:
            skills_output = output_path
        
        # 只清空技能目录（不影响规则文件）
        if skills_output.exists():
            shutil.rmtree(skills_output)
        
        skills_output.mkdir(parents=True, exist_ok=True)
        
        for skill in skills:
            if skill_dir:
                # 使用配置的文件扩展名
                skill_file = skills_output / f"{skill['name']}{file_ext}"
            else:
                skill_file = skills_output / f"{skill['name']}.md"
            
            skill_file.parent.mkdir(parents=True, exist_ok=True)
            skill_file.write_text(skill['content'], encoding='utf-8')
            logger.debug(f"写入技能: {skill_file}")
    
    def _write_rules(self, rules: List[Dict], output_path: Path, format: str):
        """写入规则文件"""
        platform_config = self.config.get('platform_config', {}).get(format, {})
        rules_dir = platform_config.get('rules_dir', 'rules')
        file_ext = platform_config.get('file_extension', '.md')
        
        if rules_dir:
            rules_output = output_path / rules_dir
            rules_output.mkdir(parents=True, exist_ok=True)
            
            for rule in rules:
                # 使用配置的文件扩展名
                rule_file = rules_output / f"{rule['name']}{file_ext}"
                rule_file.write_text(rule['content'], encoding='utf-8')
                logger.debug(f"写入规则: {rule_file}")
    
    def _generate_entry_file(self, skills: List[Dict], rules: List[Dict], 
                            output_path: Path, format: str):
        """生成入口文件（AGENTS.md 等）"""
        platform_config = self.config.get('platform_config', {}).get(format, {})
        entry_file = platform_config.get('entry_file')
        
        if not entry_file:
            return
        
        entry_path = output_path / entry_file
        
        # 生成入口文件内容
        content = self._generate_entry_content(skills, rules, format)
        entry_path.write_text(content, encoding='utf-8')
        logger.info(f"生成入口文件: {entry_path}")
    
    def _generate_entry_content(self, skills: List[Dict], rules: List[Dict], 
                               format: str) -> str:
        """生成入口文件内容"""
        lines = [
            "# AI Agents - mldong-vben5 快速开发框架",
            "",
            "## 项目概述",
            "",
            "mldong-vben5 是一个基于 Vue 3 + Vite + TypeScript 的现代化中后台前端框架，内置完整的 AI 技能与规则库。",
            "",
            "## 技术栈",
            "",
            "- **前端框架**: Vue 3.5.13",
            "- **构建工具**: Vite 6.3.5",
            "- **语言**: TypeScript 5.8.3",
            "- **UI 库**: Ant Design Vue 4.2.6",
            "- **状态管理**: Pinia 3.0.2",
            "- **路由**: Vue Router 4.5.1",
            "- **表单**: @vben/form-ui",
            "- **表格**: @vben/vxe-table",
            "",
            "## 可用技能",
            ""
        ]
        
        # 添加技能列表
        for skill in skills:
            metadata = skill.get('metadata', {})
            description = metadata.get('description', skill['name'])
            
            if format in ['cursor', 'trae']:
                lines.append(f"- [{skill['name']}]({skill['name']}/SKILL.md) - {description}")
            else:
                lines.append(f"- [{skill['name']}]({skill['name']}.md) - {description}")
        
        lines.append("")
        lines.append("## 开发规范")
        lines.append("")
        lines.append("详细规范请查看 rules 目录下的规则文件。")
        lines.append("")
        lines.append(f"## 生成时间")
        lines.append("")
        lines.append(f"- 生成时间: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        lines.append("")
        
        return "\n".join(lines)


def main():
    """主函数"""
    parser = argparse.ArgumentParser(description='mldong-vben5 技能规则库构建脚本')
    parser.add_argument('--target', default='all', 
                       help='构建目标: with_wf, without_wf, all')
    parser.add_argument('--format', default='all',
                       help='输出格式: qoder, cursor, trae, all')
    parser.add_argument('--version', default='all',
                       help='版本: with_wf, without_wf, all')
    parser.add_argument('--config', default='.qoder/skill-build-config.yml',
                       help='配置文件路径')
    
    args = parser.parse_args()
    
    try:
        builder = SkillBuilder(args.config)
        builder.build(args.target, args.format, args.version)
    except Exception as e:
        logger.error(f"构建失败: {e}", exc_info=True)
        return 1
    
    return 0


if __name__ == '__main__':
    exit(main())
