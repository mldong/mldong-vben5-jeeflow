// 粘贴 HTML 的清洗件。wangEditor 把 HTML 转成模型时走 `div.innerHTML = 字符串`，
// `<img src=x onerror=…>` 在那一刻就会被浏览器执行（实测过），而 DOMParser 产出的文档
// 是惰性的——不加载资源、不跑脚本。所以先在这里剥干净，再把串交给编辑器。
const RISKY =
  /\son\w+\s*=|<\s*(script|iframe|object|embed|link|meta|base)\b|javascript:/i;
const DROP_TAGS = 'script,iframe,object,embed,link,meta,base';

export function isRiskyHtml(html: string) {
  return RISKY.test(html);
}

export function sanitizeHtml(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  doc.body.querySelectorAll(DROP_TAGS).forEach((el) => {
    el.remove();
  });
  doc.body.querySelectorAll('*').forEach((el) => {
    for (const name of el.getAttributeNames()) {
      const value = el.getAttribute(name) ?? '';
      if (
        /^on/i.test(name) ||
        (/^(href|src|action|data-href)$/i.test(name) &&
          /^\s*javascript:/i.test(value))
      ) {
        el.removeAttribute(name);
      }
    }
  });
  return doc.body.innerHTML;
}
