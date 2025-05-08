#!/bin/bash

# 获取当前目录下的 package.json 路径
PKG_JSON_PATH="./package.json"

# 备份原始的 package.json 内容
cp $PKG_JSON_PATH ${PKG_JSON_PATH}.bak

# 定义要发布的包名
PUBLISH_NAME="mldong-vben-tailwind-config"

echo "开始发布流程..."

# 使用 awk 替换 name 字段
awk -v new_name="$PUBLISH_NAME" '
/name":/ {
    sub(/"name":.*/, "\"name\": \"" new_name "\",")
    print
    next
}
/"private":/ {
    sub(/"private":.*/, "\"private\": false,")
    print
    next
}
{print}
' $PKG_JSON_PATH > tmp.$$.json && mv tmp.$$.json $PKG_JSON_PATH

echo "已将包名更改为: $PUBLISH_NAME"

# 执行 npm publish
npm publish --no-git-checks

# 检查发布是否成功
if [ $? -eq 0 ]; then
    echo "发布成功！"
else
    echo "发布失败，正在恢复原始 package.json..."
    mv ${PKG_JSON_PATH}.bak $PKG_JSON_PATH
fi

# 不论发布是否成功，最后总是尝试删除备份文件并恢复原始内容
if [ -f "${PKG_JSON_PATH}.bak" ]; then
    mv ${PKG_JSON_PATH}.bak $PKG_JSON_PATH
    echo "已恢复原始包名"
fi

echo "完成发布流程。"
