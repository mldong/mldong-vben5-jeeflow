export const FIELD_NAME_PATTERN =
  /^(?!__proto__$|constructor$|prototype$)[A-Z_a-z]\w*$/;

export const splitConditionValues = (value: any): string[] => {
  if (Array.isArray(value)) return value.map(String).filter(Boolean);
  if (value === undefined || value === null || value === '') return [];
  return String(value)
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
};

export const hasDisplayCondition = (col: any) =>
  !!col?.ext?.controlledFieldName &&
  splitConditionValues(col.ext.controlledFieldValue).length > 0;

/** 生成不与现有字段冲突的序号，序号从当前字段数起算以保持原有命名习惯 */
export const nextFieldSeq = (columns: any[], base: string) => {
  const used = new Set(columns.map((c) => c?.fieldName));
  let seq = columns.length;
  while (used.has(`${base}_${seq}`)) seq++;
  return seq;
};

export interface FieldIssue {
  fieldName?: string;
  index: number;
  type: 'empty' | 'invalid';
}

/** 阻断保存的问题：绑定字段为空或不合法 */
export const findFieldIssues = (columns: any[]): FieldIssue[] => {
  const issues: FieldIssue[] = [];
  columns.forEach((col, index) => {
    const fieldName = String(col?.fieldName ?? '');
    if (!fieldName.trim()) {
      issues.push({ index, type: 'empty' });
    } else if (!FIELD_NAME_PATTERN.test(fieldName)) {
      issues.push({ fieldName, index, type: 'invalid' });
    }
  });
  return issues;
};

/** 同名字段中存在未配置显示条件的控件，可能同时显示并重复提交 */
export const findUnconditionedDuplicates = (columns: any[]): string[] => {
  const groups = new Map<string, any[]>();
  columns.forEach((col) => {
    if (!col?.fieldName) return;
    const list = groups.get(col.fieldName) || [];
    list.push(col);
    groups.set(col.fieldName, list);
  });
  return [...groups.entries()]
    .filter(
      ([, list]) =>
        list.length > 1 && list.some((col) => !hasDisplayCondition(col)),
    )
    .map(([name]) => name);
};

export interface ConditionConflict {
  controller: string;
  fieldName: string;
  indexes: [number, number];
  values: string[];
}

/** 同名控件受同一字段控制且命中值重叠时会同时显示；受不同字段控制的无法静态判定，不算冲突 */
export const findConditionConflicts = (columns: any[]): ConditionConflict[] => {
  const conflicts: ConditionConflict[] = [];
  columns.forEach((a, i) => {
    if (!a?.fieldName || !hasDisplayCondition(a)) return;
    const aValues = new Set(splitConditionValues(a.ext.controlledFieldValue));
    for (let j = i + 1; j < columns.length; j++) {
      const b = columns[j];
      if (
        b?.fieldName !== a.fieldName ||
        !hasDisplayCondition(b) ||
        b.ext.controlledFieldName !== a.ext.controlledFieldName
      ) {
        continue;
      }
      const values = splitConditionValues(b.ext.controlledFieldValue).filter(
        (v) => aValues.has(v),
      );
      if (values.length > 0) {
        conflicts.push({
          controller: a.ext.controlledFieldName,
          fieldName: a.fieldName,
          indexes: [i, j],
          values: [...new Set(values)],
        });
      }
    }
  });
  return conflicts;
};

export const matchesKeyword = (texts: unknown[], keyword: string) => {
  const kw = keyword.trim().toLowerCase();
  if (!kw) return true;
  return texts.some((t) =>
    String(t ?? '')
      .toLowerCase()
      .includes(kw),
  );
};

export const findValidationIssue = (columns: any[]) => {
  for (const [index, col] of columns.entries()) {
    const ext = col?.ext || {};
    const field = col?.remark || col?.fieldName;
    if (['Input', 'InputPassword', 'Textarea'].includes(col?.component)) {
      if (ext.pattern) {
        try {
          new RegExp(ext.pattern).test('');
        } catch {
          return { field, index, type: 'pattern' as const };
        }
      }
      if (
        ext.minLength !== null &&
        ext.minLength !== undefined &&
        ext.maxLength !== null &&
        ext.maxLength !== undefined &&
        Number(ext.minLength) > Number(ext.maxLength)
      ) {
        return { field, index, type: 'length' as const };
      }
    }
    if (
      col?.component === 'InputNumber' &&
      ext.min !== null &&
      ext.min !== undefined &&
      ext.max !== null &&
      ext.max !== undefined &&
      Number(ext.min) > Number(ext.max)
    ) {
      return { field, index, type: 'range' as const };
    }
  }
  return undefined;
};

export interface DropRect {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

// 占满一行（≥90% 容器宽）的控件按上下半区判断，多列行内按左右半区判断
const isFullRow = (rect: DropRect, containerWidth: number) =>
  rect.right - rect.left >= containerWidth * 0.9;

export const calcDropIndex = (
  rects: DropRect[],
  x: number,
  y: number,
  containerWidth: number,
) => {
  for (const [i, rect] of rects.entries()) {
    if (y < rect.top) return i;
    if (y > rect.bottom) continue;
    if (isFullRow(rect, containerWidth)) {
      if (y < (rect.top + rect.bottom) / 2) return i;
    } else if (x < (rect.left + rect.right) / 2) {
      return i;
    }
  }
  return rects.length;
};

const sameLine = (a: DropRect, b: DropRect) => Math.abs(a.top - b.top) < 8;

export interface DropIndicator {
  left: number;
  orientation: 'horizontal' | 'vertical';
  size: number;
  top: number;
}

/** 计算插入指示线位置（坐标与入参同一坐标系） */
export const calcDropIndicator = (
  rects: DropRect[],
  index: number,
  container: DropRect,
): DropIndicator => {
  const width = container.right - container.left;
  const rect = rects[index];
  const last = rects.at(-1);
  if (!last) {
    return {
      left: container.left,
      orientation: 'horizontal',
      size: width,
      top: container.top,
    };
  }
  if (rect) {
    const prev = index > 0 ? rects[index - 1] : undefined;
    if (prev && sameLine(prev, rect)) {
      return {
        left: (prev.right + rect.left) / 2 - 2,
        orientation: 'vertical',
        size: rect.bottom - rect.top,
        top: rect.top,
      };
    }
    return {
      left: container.left,
      orientation: 'horizontal',
      size: width,
      top: rect.top - 2,
    };
  }
  if (!isFullRow(last, width) && last.right < container.right - 40) {
    return {
      left: last.right + 2,
      orientation: 'vertical',
      size: last.bottom - last.top,
      top: last.top,
    };
  }
  return {
    left: container.left,
    orientation: 'horizontal',
    size: width,
    top: last.bottom + 2,
  };
};

const apiPathOf = (url: unknown) =>
  typeof url === 'string' ? url.trim().split('?')[0] || '' : '';

export interface FieldApiFallbacks {
  /** 组件内部固定调用的接口（如选人组件的用户/部门接口、字典接口） */
  builtin?: Record<string, string[]>;
  /** 字段未配置 组件名_api 时运行时补上的默认接口 */
  defaults?: Record<string, string>;
}

/** 字段会请求的远程接口：配置值 → 默认值，再加组件内置接口；返回 接口路径 → 字段下标 */
export const collectFieldApis = (
  columns: any[],
  fallbacks: FieldApiFallbacks = {},
) => {
  const map = new Map<string, number[]>();
  const add = (url: unknown, index: number) => {
    const path = apiPathOf(url);
    if (!path) return;
    const indexes = map.get(path) || [];
    if (!indexes.includes(index)) map.set(path, [...indexes, index]);
  };
  columns.forEach((col, index) => {
    const component = col?.component;
    add(
      col?.ext?.[`${component}_api`] || fallbacks.defaults?.[component],
      index,
    );
    (fallbacks.builtin?.[component] || []).forEach((url) => add(url, index));
  });
  return map;
};

/** 请求地址命中哪些字段的配置接口（忽略查询串与 baseURL 前缀） */
export const matchFieldApi = (
  fieldApis: Map<string, number[]>,
  url: string,
): null | string => {
  const path = apiPathOf(url);
  if (!path) return null;
  for (const api of fieldApis.keys()) {
    if (path === api || path.endsWith(api)) return api;
  }
  return null;
};
