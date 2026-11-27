export function toSelectValue(value: unknown, delimiter: string): unknown {
  if (typeof value !== 'string') {
    return value;
  }
  if (value === '') {
    return [];
  }
  return value
    .split(delimiter)
    .map((item) => item.trim())
    .filter((item) => item !== '');
}

export function toSubmittedValue(value: unknown, delimiter: string): unknown {
  if (!Array.isArray(value)) {
    return value;
  }
  return value
    .filter((item) => item !== undefined && item !== null && item !== '')
    .map(String)
    .join(delimiter);
}
