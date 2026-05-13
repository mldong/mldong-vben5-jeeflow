import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import artTemplate from 'art-template';
/* eslint-disable no-console */
// 引入yargs模块
// 引入config模块
import config from 'config';
import request from 'request';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

/**
 * 定义命令行参数tableName，别名为t，描述为表名称，必填
 * 定义命令行参数cover，别名为c，描述为是否覆盖，取舍1或0，默认值为0，非必填
 */
// eslint-disable-next-line n/prefer-global/process
const argv = yargs(hideBin(process.argv))
  .option('tableName', {
    alias: 't',
    demandOption: true,
    describe: '表名称',
    type: 'string',
  })
  .option('cover', {
    alias: 'c',
    default: 0,
    describe: '是否覆盖',
    type: 'number',
  })
  .option('data', {
    alias: 'd',
    default: 0,
    describe: '是否仅生成元数据',
    type: 'number',
  })
  .help()
  .alias('help', 'h').argv;
// 获取tableName和cover参数
const { cover, tableName } = argv;
// 创建一个兼容函数
function getDirname(importMetaUrl) {
  // 如果运行环境支持 import.meta.dirname，则直接使用
  if (import.meta.dirname !== undefined) {
    return import.meta.dirname;
  }
  // 否则，使用 fileURLToPath + dirname 回退
  return path.dirname(fileURLToPath(importMetaUrl));
}

// 使用方式
const genDir = getDirname(import.meta.url);

const rootDir = path.resolve(genDir, '../');

// 控制台打印tableName和cover
console.log(`tableName: ${tableName}, cover: ${cover}`);
/**
 * {
  "apiUrl": "https://lowcode.mldong.com/api/dev/schema/getByTableName",
  "theme": "default",
  "appId": "1631219416960266241",
  "appSecret": "",
  "templates": [
    {
      "name": "首页模板",
      "selected": true,
      "templateFile": "index.art",
      "targetPath": "src/views/<{moduleName}>/<{tableCamelName}>",
      "targetFileName": "index.vue"
    }
  ]
}
 */
// 从cconfig模块中获取apiUrl、theme、appId、appSecret、templates属性，采用析构的方式
const { apiUrl, appId, appSecret, templates, theme } = config;
// 控制台打印apiUrl
console.log(`apiUrl: ${apiUrl}`);
console.log(`theme: ${theme}`);
console.log(`appId: ${appId}`);
console.log(`appSecret: ${appSecret}`);
console.log(`templates: ${JSON.stringify(templates, null, 2)}`);
/**
 * 定义一个函数，请求接中获取元数据，入骖为tableName，出参为元数据,使用Promise异步处理
 * curl -H 'appId:1631219416960266241' -X GET https://lowcode.mldong.com/api/dev/schema/getByTableName?tableName=sys_role
 * 使用request请求库发送请求
 */
const getMetaData = (tableName) => {
  return new Promise((resolve, reject) => {
    request(
      {
        headers: {
          appId,
          appSecret,
        },
        json: true,
        method: 'GET',
        qs: {
          tableName,
        },
        url: apiUrl,
      },
      (err, res, body) => {
        if (err) {
          reject(err);
        }
        if (body.code === 0) {
          const d = body?.data;
          // 增加kebab-case字段
          if (d) {
            d.kebabCaseName = tableName
              .replace(`${d.moduleName}_`, '')
              .replaceAll('_', '-');
            d.config = config;
          }
          resolve(d);
        } else {
          reject(body?.msg);
        }
      },
    );
  });
};

/**
 * 获取数据库表列表
 * POST /dev/schema/dbTable
 */
const getDbTables = () => {
  const dbTableUrl = apiUrl.replace('/getByTableName', '/dbTable');
  return new Promise((resolve, reject) => {
    request(
      {
        headers: {
          appId,
          appSecret,
        },
        json: true,
        method: 'POST',
        url: dbTableUrl,
        body: {},
      },
      (err, res, body) => {
        if (err) {
          reject(err);
        }
        if (body.code === 0) {
          resolve(body?.data || []);
        } else {
          reject(body?.msg);
        }
      },
    );
  });
};

/**
 * 导入表到元数据系统
 * POST /dev/schema/importTable
 * @param schemaGroupId 分组ID
 * @param tableNames 表名称数组
 */
const importTable = (schemaGroupId, tableNames) => {
  const importUrl = apiUrl.replace('/getByTableName', '/importTable');
  return new Promise((resolve, reject) => {
    request(
      {
        headers: {
          appId,
          appSecret,
        },
        json: true,
        method: 'POST',
        url: importUrl,
        body: {
          schemaGroupId,
          tableNames,
        },
      },
      (err, res, body) => {
        if (err) {
          reject(err);
        }
        if (body.code === 0) {
          resolve(body?.data);
        } else {
          reject(body?.msg);
        }
      },
    );
  });
};

/**
 * 自动导入表并重新生成代码
 * @param tableName 表名称
 */
const autoImportAndGenerate = async (tableName) => {
  console.log('\n========================================');
  console.log(`⚡ 自动导入模式启动`);
  console.log('========================================');
  console.log(`数据模型 ${tableName} 不存在，正在自动导入...`);

  try {
    // 1. 检查数据库表是否存在
    console.log('\n[步骤 1/4] 检查数据库表...');
    const dbTables = await getDbTables();
    const tableExists = dbTables.some((table) => table.name === tableName);

    if (!tableExists) {
      console.log(`❌ 数据库中不存在表 ${tableName}`);
      console.log('请先在数据库中创建该表，然后重新执行命令。');
      console.log('========================================');
      return;
    }

    // 2. 显示表信息
    console.log('[步骤 2/4] 获取表信息...');
    const tableInfo = dbTables.find((table) => table.name === tableName);
    console.log(`✅ 找到表: ${tableInfo.name}`);
    console.log(`   表注释: ${tableInfo.comment || '无'}`);

    // 3. 导入到元数据系统（默认分组ID为1）
    console.log('\n[步骤 3/4] 导入到元数据系统...');
    const schemaGroupId = '1'; // 默认分组（字符串类型）
    await importTable(schemaGroupId, [tableName]);
    console.log(`✅ 导入成功！表已添加到分组 ${schemaGroupId}`);

    // 4. 重新获取元数据并生成代码
    console.log('\n[步骤 4/4] 重新生成代码...');
    const data = await getMetaData(tableName);

    // 继续执行正常的生成流程
    const selectedTemplates = getSelectedTemplates(data);
    appendComponentProps(data);

    selectedTemplates.forEach((template) => {
      const templateContent = template.templateContent;
      const renderContent = artTemplate.render(templateContent, data);
      const targetPath = artTemplate.render(template.targetPath, data);
      const targetFileName = artTemplate.render(template.targetFileName, data);
      const targetFile = path.join(rootDir, targetPath, targetFileName);
      createDir(path.join(rootDir, targetPath));

      if (cover === 1) {
        fs.writeFileSync(targetFile, renderContent);
      } else {
        if (fs.existsSync(targetFile)) {
          if (argv.data === 1) {
            fs.writeFileSync(targetFile, renderContent);
          }
        } else {
          fs.writeFileSync(targetFile, renderContent);
        }
      }
    });

    createCustomComponent(data);

    console.log('\n========================================');
    console.log('✅ 代码生成完成！');
    console.log('========================================');
    console.log('提示：建议在后端管理系统中完善元数据：');
    console.log('  1. 检查字段组件类型是否正确');
    console.log('  2. 配置字典字段的字典编码');
    console.log('  3. 设置搜索字段和列表字段');
    console.log('  4. 完成表单设计（可选）');
    console.log('========================================');
  } catch (error) {
    console.log('\n========================================');
    console.log(`❌ 自动导入失败: ${error}`);
    console.log('========================================');
    console.log('可能的原因：');
    console.log('  1. 后端服务未正常运行');
    console.log('  2. 表不存在于数据库中');
    console.log('  3. 网络连接问题');
    console.log('\n请检查后端服务或尝试手动导入。');
  }
};

/**
 * 定义一个函数，返回所有选中的模板数组
 * 读取所有模板内容，存入templateContent字段，并将字段追加到templates数组中
 */
const getSelectedTemplates = (data) => {
  const selectedTemplates = [];
  templates
    .filter((template) => {
      if (typeof template.selected === 'string') {
        // 模板语法
        return artTemplate.render(template.selected, data) === 'true';
      }
      return true;
    })
    .forEach((template) => {
      if (
        (argv.data !== 1 && template.selected) ||
        (argv.data === 1 && template.data)
      ) {
        const templateFile = template.templateFile;
        let mTheme = theme;
        // 如果元数据配置有模板主题，则使用元数据的配置
        if (
          data?.ext?.theme &&
          fs.existsSync(path.join(genDir, 'templates', data?.ext?.theme))
        ) {
          mTheme = data?.ext?.theme;
        }
        // 读取模板内容前要判断文件是否存在
        console.log(path.join(genDir, 'templates', mTheme, templateFile));
        if (
          fs.existsSync(path.join(genDir, 'templates', mTheme, templateFile))
        ) {
          const templateContent = fs.readFileSync(
            path.join(genDir, 'templates', mTheme, templateFile),
            'utf8',
          );
          template.templateContent = templateContent;
          selectedTemplates.push(template);
        }
      }
    });
  return selectedTemplates;
};
// 定义一个函数，入参为文件路径，如果文件不存在，则自创建目录
const createDir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, {
      recursive: true,
    });
  }
};
// 原始语法的界定符规则
artTemplate.defaults.rules[0].test =
  // eslint-disable-next-line regexp/no-super-linear-backtracking
  /<%(#?)((?:==|=#|[=-])?)[ \t]*([\s\S]*?)[ \t]*(-?)%>/;
// 标准语法的界定符规则
// eslint-disable-next-line regexp/no-super-linear-backtracking
artTemplate.defaults.rules[1].test = /<\{([@#]?)[ \t]*(\/?)([\s\S]*?)[ \t]*\}>/;
// 禁止转义
artTemplate.defaults.escape = false;
// 禁止压缩
artTemplate.defaults.minimize = false;
// 给artTemplate导入的模板变量stringify为JSON.stringify
artTemplate.defaults.imports.stringify = JSON.stringify; // url转成方法名
// 处理默认值
artTemplate.defaults.imports.handleDefault = function (v, columm) {
  if (v) {
    if (columm?.componentProps?.dataType === 'number') {
      return Number(v);
    }
    if (columm.dataType === '12') {
      return Number(v);
    }
  }
  return v;
};
// 将形如url地址/sys/user/testPost 转成小驼峰命名 sysUserTestPost
artTemplate.defaults.imports.urlToCamelCase = (url) => {
  const str = url.slice(1).replaceAll('/', '_');
  // 下划线转小驼峰
  return str.replaceAll(/_(\w)/g, (all, letter) => {
    return letter.toUpperCase();
  });
};
// 定义一个函数，给data.columns数组的每一个元素追加componentProps
const appendComponentProps = (data) => {
  data?.columns.forEach((column) => {
    const componentProps = {};
    // 组件配置以组件配置+下划线开头，例：Input_xx，Select_xx
    Object.keys(column.ext)
      .filter((key) => key.startsWith(`${column.component}_`))
      .forEach((key) => {
        componentProps[key.replace(`${column.component}_`, '')] =
          column.ext[key];
      });
    column.componentProps = componentProps;
    column.componentProps.placeholder =
      column.ext?.placeholder || `请输入${column.remark}`;
    if (
      [
        'ApiCascader',
        'ApiDict',
        'ApiSelect',
        'ApiTreeSelect',
        'AutoComplete',
        'Select',
        'Upload',
      ].includes(column.component)
    ) {
      column.componentProps.placeholder =
        column.ext?.placeholder || `请选择${column.remark}`;
      if (
        column.component === 'ApiDict' &&
        componentProps.renderType === 'RadioGroup'
      ) {
        componentProps.isBtn = componentProps.isBtn !== 0;
      }
      if (column.component === 'ApiTreeSelect') {
        const replaceFields = componentProps.replaceFields || {};
        if (Object.keys(replaceFields).length > 0) {
          componentProps.labelField = replaceFields.title || 'name';
          componentProps.valueField = replaceFields.value || 'id';
          delete componentProps.replaceFields;
        }
      }
    }
    if (column.component === 'RangePicker') {
      if (column.placeholder) {
        columm.componentProps.placeholder = column.ext.placeholder.split(',');
      } else {
        column.componentProps.placeholder = ['开始日期', '结束日期'];
      }
    } else if (column.component === 'CustomComponent') {
      // 自定义组件需要特殊处理
      column.component = column.componentProps.componentName;
      delete column.componentProps.componentName;
    } else if (
      column.component === 'Switch' &&
      column.componentProps.dataType === 'number'
    ) {
      column.componentProps.unCheckedValue = Number(
        column.componentProps.unCheckedValue || 0,
      );
      column.componentProps.checkedValue = Number(
        column.componentProps.checkedValue || 1,
      );
    }
    column.searchComponentProps = column.componentProps;

    if (
      (column.component === 'ApiSelect' && column.ext.searchType === 'IN') ||
      (column.component === 'ApiDict' &&
        column.componentProps.renderType === 'Select' &&
        column.ext.searchType === 'IN')
    ) {
      // 设置为多选
      column.searchComponentProps.mode = 'multiple';
    }
  });
};
/**
 * 根据模板文件名获取模板配置
 * @param {*} templateFile
 */
const getTemplateByFileName = (templateFile) => {
  const template = templates.find((item) => item.templateFile === templateFile);
  if (template !== null && template !== undefined) {
    const templateFile = template.templateFile;
    // 读取模板内容前要判断文件是否存在
    if (fs.existsSync(path.join(genDir, 'templates', theme, templateFile))) {
      const templateContent = fs.readFileSync(
        path.join(genDir, 'templates', theme, templateFile),
        'utf8',
      );
      template.templateContent = templateContent;
    }
    return template;
  }
};
const _createCustomComponent = (template, column, data) => {
  // 获取模板内容
  const templateContent = template.templateContent;
  // 使用 artTemplate 模板引擎渲染模板内容
  const renderContent = artTemplate.render(templateContent, data);
  // 使用 artTemplate 模板引擎渲染目标路径
  const targetPath = artTemplate.render(template.targetPath, data);
  // 使用 artTemplate 模板引擎渲染目标文件名
  const targetFileName = `${column.component}.vue`;
  // 构建目标文件路径

  const targetFile = path.join(rootDir, targetPath, targetFileName);
  // 创建目标路径

  createDir(path.join(rootDir, targetPath));
  // 如果覆盖参数为2
  if (cover === 2) {
    // 直接将渲染内容写入目标文件
    fs.writeFileSync(targetFile, renderContent);
  } else {
    // 如果目标文件不存在
    if (!fs.existsSync(targetFile)) {
      // 将渲染内容写入目标文件
      fs.writeFileSync(targetFile, renderContent);
    }
  }
};
/**
 * 创建自定义表单/列表组件(src/views/<{moduleName}>/<{tableCamelName}>/components/form|view目录下)
 * @param {*} data
 */
const createCustomComponent = (data) => {
  // 获取所有自定义组件列
  const customColumns =
    data?.columns.filter(
      (column) => column.component === column.ext.CustomComponent_componentName,
    ) || [];
  const customFormComponent = getTemplateByFileName('customFormComponent.art');
  const customViewComponent = getTemplateByFileName('customViewComponent.art');
  customColumns.forEach((column) => {
    const isCreateForm =
      (column.ext.addHide !== true && column.ext.addHide !== 1) ||
      (column.ext.editHide !== true && column.ext.editHide !== 1);
    const isCreateView =
      (column.ext.listHide !== true && column.ext.viewHide !== 1) ||
      (column.ext.listHide !== true && column.ext.viewHide !== 1);
    if (isCreateForm && customFormComponent) {
      _createCustomComponent(customFormComponent, column, data);
    }
    if (isCreateView && customViewComponent) {
      _createCustomComponent(customViewComponent, column, data);
    }
  });
};
tableName?.split(',').forEach((tableName) => {
  getMetaData(tableName)
    .then((data) => {
      // 定义变量selectedTemplates，调用getSelectedTemplates函数
      const selectedTemplates = getSelectedTemplates(data);
      appendComponentProps(data);
      // forEach遍历selectedTemplates，使用artTemplate渲染模板template.templateContent
      selectedTemplates.forEach((template) => {
        // 获取模板内容
        const templateContent = template.templateContent;
        // 使用 artTemplate 模板引擎渲染模板内容
        const renderContent = artTemplate.render(templateContent, data);
        // 使用 artTemplate 模板引擎渲染目标路径
        const targetPath = artTemplate.render(template.targetPath, data);
        // 使用 artTemplate 模板引擎渲染目标文件名
        const targetFileName = artTemplate.render(
          template.targetFileName,
          data,
        );
        // 构建目标文件路径
        const targetFile = path.join(rootDir, targetPath, targetFileName);
        // 创建目标路径
        createDir(path.join(rootDir, targetPath));
        // 如果覆盖参数为1
        if (cover === 1) {
          // 直接将渲染内容写入目标文件
          fs.writeFileSync(targetFile, renderContent);
        } else {
          // 如果目标文件不存在
          if (fs.existsSync(targetFile)) {
            // 如果为仅生成元数据
            if (argv.data === 1) {
              fs.writeFileSync(targetFile, renderContent);
            }
          } else {
            // 将渲染内容写入目标文件
            fs.writeFileSync(targetFile, renderContent);
          }
        }
      });
      // 创建自定义表单/列表组件(src/views/<{moduleName}>/<{tableCamelName}>/components/form|view目录下)
      createCustomComponent(data);
    })
    .catch(async (error) => {
      if (error === '数据模型不存在') {
        // 自动导入并重新生成
        await autoImportAndGenerate(tableName);
      } else {
        console.log(error);
      }
    });
});
