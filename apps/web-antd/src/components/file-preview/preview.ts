import { message } from 'ant-design-vue';
import MarkdownIt from 'markdown-it';

import { requestClient } from '#/api/request';

/**
 * 文件预览共享模块：判定、取流、落地、markdown 渲染。
 * 支持面与后端 preview_type（doclib 契约 07-文档库.md）逐字对齐：
 * pdf 1 + 图片 7 + 文本 8；两处不同步就会出现"前端可点、后端 400004"。
 */
export const PREVIEWABLE_EXTS: ReadonlySet<string> = new Set([
  'bmp',
  'csv',
  'gif',
  'htm',
  'html',
  'jpeg',
  'jpg',
  'json',
  'log',
  'md',
  'pdf',
  'png',
  'svg',
  'txt',
  'webp',
  'xml',
]);

export function previewSupported(ext?: null | string) {
  return PREVIEWABLE_EXTS.has((ext || '').replace(/^\./, '').toLowerCase());
}

export const PREVIEW_UNSUPPORTED_HINT =
  '该类型暂不支持在线预览，请下载后本地查看';

export function toAbsolute(url?: null | string) {
  if (!url) return '';
  try {
    return new URL(url, window.location.origin).toString();
  } catch {
    return url;
  }
}

export function extFromName(name?: null | string) {
  return (name || '').split('.').pop()?.toLowerCase() || '';
}

/**
 * 走前端自身的接口通道取文件字节：requestClient 已带 baseURL 与 Authorization，
 * 只给 pathname，避免拼出 /api/api/...。跨域地址上的 a[download] 会被浏览器忽略，
 * 所以必须先拿字节再落地。
 */
export async function loadFileBlob(url?: null | string): Promise<Blob | null> {
  const abs = toAbsolute(url);
  if (!abs) return null;
  const parsed = new URL(abs);
  const attempts = [parsed.pathname + parsed.search, abs];
  for (const target of attempts) {
    try {
      const blob = await requestClient.get<Blob>(target, {
        responseType: 'blob',
        responseReturn: 'body',
      });
      // 后端出错时回的是 JSON 信封，不是文件
      if (blob && String(blob.type || '').includes('application/json'))
        continue;
      return blob;
    } catch {
      // 换下一种取法
    }
  }
  return null;
}

/**
 * 受控通道取字节：POST 带 body（fileInfoId），requestClient 附 Authorization。
 * requestClient 对 blob 不做业务码解包，出错时信封以 application/json blob 到手，就地解析提示。
 */
export async function loadFileBlobByPost(
  path: string,
  data: Record<string, any>,
): Promise<Blob | null> {
  try {
    const blob = await requestClient.post<Blob>(path, data, {
      responseType: 'blob',
      responseReturn: 'body',
    });
    if (blob && String(blob.type || '').includes('application/json')) {
      try {
        const envelope = JSON.parse(await blob.text());
        if (envelope?.msg) message.warning(envelope.msg);
      } catch {
        // 信封解析失败就只当取不到字节
      }
      return null;
    }
    return blob;
  } catch {
    return null;
  }
}

/** 从文件地址取带后缀的名字：物理文件名是 <雪花号>.<ext>，展示名更可读 */
export function nameFromUrl(url?: null | string, displayName?: string) {
  const tail = decodeURIComponent(
    toAbsolute(url).split('/').pop()?.split('?')[0] || '',
  );
  const ext = tail.includes('.') ? tail.slice(tail.lastIndexOf('.')) : '';
  if (!displayName) return tail || `file${ext}`;
  // 名字本身已带后缀时不再追加，否则会下载成 xxx.png.png
  if (ext && displayName.toLowerCase().endsWith(ext.toLowerCase())) {
    return displayName;
  }
  return `${displayName}${ext}`;
}

/** 展示名不带后缀时补上，已带则原样 */
export function nameWithExt(name?: null | string, ext?: null | string) {
  const clean = (ext || '').replace(/^\./, '');
  const base = name || 'file';
  if (!clean || base.toLowerCase().endsWith(`.${clean.toLowerCase()}`)) {
    return base;
  }
  return `${base}.${clean}`;
}

/** 把已取到的字节落成下载文件（objectUrl + a[download]） */
export function saveBlob(blob: Blob, filename = 'file') {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  // 浏览器异步取 blob，过早 revoke 会留下空文件
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60_000);
}

/** 真实下载（直链）：拿到文件字节再落地，拿不到才退回新标签打开 */
export async function downloadFile(url?: null | string, filename?: string) {
  const abs = toAbsolute(url);
  if (!abs) {
    message.warning('没有可下载的文件地址');
    return false;
  }
  const blob = await loadFileBlob(abs);
  if (!blob) {
    window.open(abs, '_blank', 'noopener');
    return false;
  }
  saveBlob(blob, filename || nameFromUrl(abs));
  return true;
}

/**
 * 受控下载：按 fileInfoId 走 POST /sys/fileInfo/download（仅登录态）取字节再落地。
 * 业务判权在业务门端点（doclib 的 /doc/document/download 等）做过。
 */
export async function downloadFileByFileInfoId(
  fileInfoId?: null | string,
  filename?: string,
) {
  if (!fileInfoId) {
    message.warning('没有可下载的文件');
    return false;
  }
  const blob = await loadFileBlobByPost('/sys/fileInfo/download', {
    fileInfoId,
  });
  if (!blob) return false;
  saveBlob(blob, filename);
  return true;
}

/**
 * 静态服务回 text/* 时通常不带 charset，浏览器会按系统本地编码解码（中文 Windows 上是 GBK），
 * 中文正文直接变乱码，所以预览前把 UTF-8 写进 MIME 类型。
 */
export function withUtf8(blob: Blob, forceType?: string): Blob {
  if (/charset=/i.test(blob.type)) return blob;
  const type = forceType || blob.type;
  if (!type.toLowerCase().startsWith('text/')) return blob;
  return new Blob([blob], { type: `${type};charset=utf-8` });
}

/** 预览取文本；失败给空串，由调用方显示"取不到内容" */
export async function readAsText(blob: Blob): Promise<string> {
  try {
    return await blob.text();
  } catch {
    return '';
  }
}

const MD_EXT = /\.(md|markdown)$/i;

/**
 * markdown 渲染（markdown-it，html:false 转义内嵌 HTML 防注入，linkify 识别链接）。
 * 输出带基础排版样式的完整 HTML 文档，交给沙箱 iframe 渲染。
 */
export function renderMarkdownToHtmlDoc(text: string): string {
  const md = new MarkdownIt({ html: false, linkify: true });
  const body = md.render(text || '');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
body{font-family:-apple-system,'Segoe UI','Microsoft YaHei',sans-serif;font-size:14px;line-height:1.7;color:#1f2328;margin:16px;}
h1,h2,h3,h4,h5,h6{margin:16px 0 8px;line-height:1.4;}
p{margin:8px 0;}
pre{background:#f6f8fa;padding:12px;border-radius:6px;overflow:auto;}
code{background:#f6f8fa;padding:2px 4px;border-radius:4px;font-size:13px;}
pre code{padding:0;background:transparent;}
blockquote{margin:8px 0;padding:2px 12px;border-left:4px solid #d0d7de;color:#59636e;}
table{border-collapse:collapse;margin:8px 0;}
th,td{border:1px solid #d0d7de;padding:6px 12px;}
img{max-width:100%;}
a{color:#0969da;}
</style></head><body>${body}</body></html>`;
}

export function isMarkdownName(name?: null | string) {
  return MD_EXT.test(name || '');
}

/** 渲染方式判定；认不出来返回空串，由调用方决定报错还是兜底 */
export function guessKind(name = '') {
  const n = name;
  if (/\.pdf$/i.test(n)) return 'pdf';
  if (/\.(png|jpe?g|gif|webp|bmp|svg|ico)$/i.test(n)) return 'image';
  if (/\.(html?|xhtml)$/i.test(n)) return 'html';
  if (isMarkdownName(n)) return 'md';
  if (/\.(txt|csv|json|xml|log)$/i.test(n)) return 'text';
  return 'unknown';
}
