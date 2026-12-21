const CONFIG_CODE_PATTERN = /^[A-Z][A-Z0-9_]*$/;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isValidConfigCode(code: string): boolean {
  return CONFIG_CODE_PATTERN.test(code);
}

export function configCodeToSlug(code: string): string {
  return String(code ?? '')
    .trim()
    .toLowerCase()
    .replaceAll('_', '-');
}

export function configCodeFromRoutePath(path: string): null | string {
  const segments = String(path ?? '')
    .split('/')
    .filter(Boolean);
  const slug = segments[segments.length - 1] ?? '';
  if (!SLUG_PATTERN.test(slug)) {
    return null;
  }
  const code = slug.replaceAll('-', '_').toUpperCase();
  return isValidConfigCode(code) ? code : null;
}
