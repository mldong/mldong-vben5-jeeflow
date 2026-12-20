import { describe, expect, it } from 'vitest';

import {
  calcDropIndex,
  calcDropIndicator,
  collectFieldApis,
  findConditionConflicts,
  findFieldIssues,
  findUnconditionedDuplicates,
  findValidationIssue,
  matchesKeyword,
  matchFieldApi,
  nextFieldSeq,
  splitConditionValues,
} from './form-designer-fields';

const rect = (left: number, top: number, right: number, bottom: number) => ({
  bottom,
  left,
  right,
  top,
});

const cond = (fieldName: string, controller: string, values: string) => ({
  ext: { controlledFieldName: controller, controlledFieldValue: values },
  fieldName,
});

describe('findConditionConflicts', () => {
  it('flags same-name controls whose values overlap on one controller', () => {
    const columns = [
      { fieldName: 'status' },
      cond('reason', 'status', '0,1'),
      cond('reason', 'status', '1, 2'),
    ];
    expect(findConditionConflicts(columns)).toEqual([
      {
        controller: 'status',
        fieldName: 'reason',
        indexes: [1, 2],
        values: ['1'],
      },
    ]);
  });

  it('accepts mutually exclusive values and different controllers', () => {
    const columns = [
      cond('reason', 'status', '0'),
      cond('reason', 'status', '1'),
      cond('reason', 'type', '0'),
      cond('other', 'status', '0'),
    ];
    expect(findConditionConflicts(columns)).toEqual([]);
  });

  it('ignores controls without a complete condition', () => {
    const columns = [
      cond('reason', 'status', ''),
      cond('reason', 'status', '1'),
    ];
    expect(findConditionConflicts(columns)).toEqual([]);
  });
});

describe('matchesKeyword', () => {
  it('matches any text case-insensitively and treats blank as match', () => {
    expect(matchesKeyword(['审批意见', 'Opinion'], 'opin')).toBe(true);
    expect(matchesKeyword(['审批意见', undefined], '意见')).toBe(true);
    expect(matchesKeyword(['标题'], 'x')).toBe(false);
    expect(matchesKeyword(['标题'], '  ')).toBe(true);
  });
});

describe('nextFieldSeq', () => {
  it('skips sequence numbers already taken after a delete', () => {
    const columns = [{ fieldName: 'Input_0' }, { fieldName: 'Input_2' }];
    expect(nextFieldSeq(columns, 'Input')).toBe(3);
  });

  it('starts from the column count when nothing collides', () => {
    expect(nextFieldSeq([{ fieldName: 'title' }], 'Input')).toBe(1);
  });
});

describe('field issues', () => {
  it('blocks empty and illegal names but allows intentional duplicates', () => {
    const issues = findFieldIssues([
      { fieldName: 'title' },
      { fieldName: '' },
      { fieldName: '1abc' },
      { fieldName: 'user-name' },
      { fieldName: 'title' },
    ]);
    expect(issues).toEqual([
      { index: 1, type: 'empty' },
      { fieldName: '1abc', index: 2, type: 'invalid' },
      { fieldName: 'user-name', index: 3, type: 'invalid' },
    ]);
  });

  it('only warns on duplicates where a control lacks a display condition', () => {
    const cond = (v: string) => ({
      controlledFieldName: 'status',
      controlledFieldValue: v,
    });
    expect(
      findUnconditionedDuplicates([
        { fieldName: 'reason', ext: cond('0,1') },
        { fieldName: 'reason', ext: cond('2') },
      ]),
    ).toEqual([]);
    expect(
      findUnconditionedDuplicates([
        { fieldName: 'reason', ext: cond('0') },
        { fieldName: 'reason', ext: { controlledFieldName: 'status' } },
        { fieldName: 'other' },
      ]),
    ).toEqual(['reason']);
  });

  it('splits stored condition values', () => {
    expect(splitConditionValues(' 0, 1 ,')).toEqual(['0', '1']);
    expect(splitConditionValues(undefined)).toEqual([]);
  });
});

describe('validation configuration', () => {
  it('rejects an invalid regular expression', () => {
    expect(
      findValidationIssue([
        { fieldName: 'title', component: 'Input', ext: { pattern: '[' } },
      ]),
    ).toEqual({ field: 'title', index: 0, type: 'pattern' });
  });

  it('rejects inverted length limits', () => {
    expect(
      findValidationIssue([
        {
          fieldName: 'title',
          component: 'Input',
          ext: { minLength: 10, maxLength: 5 },
        },
      ]),
    ).toMatchObject({ type: 'length' });
  });

  it('rejects inverted numeric bounds', () => {
    expect(
      findValidationIssue([
        {
          fieldName: 'amount',
          component: 'InputNumber',
          ext: { min: 10, max: 5 },
        },
      ]),
    ).toMatchObject({ type: 'range' });
  });

  it('accepts valid bounds including zero', () => {
    expect(
      findValidationIssue([
        {
          fieldName: 'amount',
          component: 'InputNumber',
          ext: { min: 0, max: 5 },
        },
      ]),
    ).toBeUndefined();
  });

  it('rejects dangerous and padded field keys', () => {
    const columns = ['__proto__', 'constructor', 'prototype', ' title '].map(
      (fieldName) => ({ fieldName }),
    );
    expect(findFieldIssues(columns)).toHaveLength(4);
  });
});

describe('drop position', () => {
  // 两行：第一行左右两个半宽控件，第二行一个整行控件
  const rects = [
    rect(0, 0, 400, 40),
    rect(400, 0, 800, 40),
    rect(0, 50, 800, 90),
  ];

  it('uses horizontal halves inside a multi-column line', () => {
    expect(calcDropIndex(rects, 100, 20, 800)).toBe(0);
    expect(calcDropIndex(rects, 300, 20, 800)).toBe(1);
    expect(calcDropIndex(rects, 500, 20, 800)).toBe(1);
    expect(calcDropIndex(rects, 700, 20, 800)).toBe(2);
  });

  it('uses vertical halves for full-width rows and appends below the last', () => {
    expect(calcDropIndex(rects, 700, 60, 800)).toBe(2);
    expect(calcDropIndex(rects, 100, 85, 800)).toBe(3);
    expect(calcDropIndex(rects, 100, 200, 800)).toBe(3);
    expect(calcDropIndex([], 0, 0, 800)).toBe(0);
  });

  it('draws a vertical bar between controls on the same line', () => {
    const container = rect(0, 0, 800, 90);
    expect(calcDropIndicator(rects, 1, container)).toMatchObject({
      orientation: 'vertical',
      top: 0,
    });
    expect(calcDropIndicator(rects, 2, container)).toMatchObject({
      orientation: 'horizontal',
      size: 800,
    });
    expect(calcDropIndicator(rects, 3, container)).toMatchObject({
      orientation: 'horizontal',
      top: 92,
    });
  });

  it('draws a vertical bar after a half-width last control', () => {
    const half = [rect(0, 0, 400, 40)];
    expect(calcDropIndicator(half, 1, rect(0, 0, 800, 40))).toMatchObject({
      left: 402,
      orientation: 'vertical',
    });
  });
});

describe('field api matching', () => {
  const columns = [
    { component: 'ApiSelect', ext: { ApiSelect_api: '/apply_user/select' } },
    {
      component: 'ApiTreeSelect',
      ext: { ApiTreeSelect_api: '/sys/dept/tree?x=1' },
    },
    { component: 'ApiSelect', ext: { ApiSelect_api: '/apply_user/select' } },
    { component: 'Input', ext: { Input_api: '' } },
    { component: 'Select', ext: { ApiSelect_api: '/stale/key' } },
  ];
  const apis = collectFieldApis(columns);

  it('collects configured apis by path, ignoring stale keys of other components', () => {
    expect([...apis.entries()]).toEqual([
      ['/apply_user/select', [0, 2]],
      ['/sys/dept/tree', [1]],
    ]);
  });

  it('falls back to definition defaults and adds built-in apis', () => {
    const map = collectFieldApis(
      [
        { component: 'ApiSelectTable', ext: {} },
        {
          component: 'ApiSelectTable',
          ext: { ApiSelectTable_api: '/biz/x/page' },
        },
        { component: 'UserSelect', ext: {} },
        { component: 'ApiDict', ext: {} },
      ],
      {
        builtin: {
          ApiDict: ['/sys/dict/getByDictType'],
          UserSelect: ['/sys/user/select', '/sys/dept/tree'],
        },
        defaults: { ApiSelectTable: '/sys/user/page' },
      },
    );
    expect([...map.entries()]).toEqual([
      ['/sys/user/page', [0]],
      ['/biz/x/page', [1]],
      ['/sys/user/select', [2]],
      ['/sys/dept/tree', [2]],
      ['/sys/dict/getByDictType', [3]],
    ]);
  });

  it('matches request urls with query or base prefix', () => {
    expect(matchFieldApi(apis, '/apply_user/select')).toBe(
      '/apply_user/select',
    );
    expect(matchFieldApi(apis, '/sys/dept/tree?pid=1')).toBe('/sys/dept/tree');
    expect(matchFieldApi(apis, '/api/apply_user/select')).toBe(
      '/apply_user/select',
    );
    expect(matchFieldApi(apis, '/sys/user/select')).toBeNull();
    expect(matchFieldApi(apis, '')).toBeNull();
  });
});
