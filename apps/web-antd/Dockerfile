FROM registry.cn-zhangjiakou.aliyuncs.com/mldong/nginx:latest

# 删除默认站点配置（避免冲突）
RUN rm -f /etc/nginx/conf.d/default.conf

# 复制模板作为最终的 nginx 配置（直接使用，不做变量替换）
COPY nginx.conf.template /etc/nginx/nginx.conf

# 复制前端构建产物
COPY dist/ /usr/share/nginx/html/
# 暴露端口
EXPOSE 80
# 启动 Nginx 前台运行
CMD ["nginx", "-g", "daemon off;"]
