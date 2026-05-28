import type { VxeTableGridOptions } from '@vben/plugins/vxe-table';

import type { ComponentPropsMap, ComponentType } from './component';

import { h } from 'vue';

import { globalShareState } from '@vben/common-ui';
import {
  setupVbenVxeTable,
  useVbenVxeGrid as useGrid,
} from '@vben/plugins/vxe-table';

import { Button, Image } from 'antdv-next';

import { modelPropNameMap, useVbenForm } from './form';
import { get } from '#/util/tool';
import { componentMap } from '#/components/view/component-map';

setupVbenVxeTable({
  configVxeTable: (vxeUI) => {
    vxeUI.setConfig({
      grid: {
        align: 'center',
        border: false,
        columnConfig: {
          resizable: true,
        },
        minHeight: 180,
        formConfig: {
          // 全局禁用vxe-table的表单配置，使用formOptions
          enabled: false,
        },
        proxyConfig: {
          autoLoad: true,
          response: {
            result: 'rows',
            total: 'recordCount',
            list: 'rows',
          },
          showActiveMsg: true,
          showResponseMsg: false,
        },
        round: true,
        showOverflow: true,
        size: 'small',
      } as VxeTableGridOptions,
    });

    // 表格配置项可以用 cellRender: { name: 'CellImage' },
    vxeUI.renderer.add('CellImage', {
      renderTableDefault(renderOpts, params) {
        const { props } = renderOpts;
        const { column, row } = params;
        return h(Image, { src: row[column.field], ...props });
      },
    });

    // 表格配置项可以用 cellRender: { name: 'CellLink' },
    vxeUI.renderer.add('CellLink', {
      renderTableDefault(renderOpts) {
        const { props } = renderOpts;
        return h(
          Button,
          { size: 'small', type: 'link' },
          { default: () => props?.text },
        );
      },
    });
    // 注册@/components/view/下面所有列渲染器
      componentMap.forEach((comp, key) => {
        // 创建一个渲染器
        vxeUI.renderer.add(key, {
          // 默认显示模板
          renderDefault(renderOpts, params) {
            const { row, column } = params;
            return h(comp, {
              ...renderOpts.props,
              value: get(row, column.field),
            });
          },
        });
      });
      // 这里可以自行扩展 vxe-table 的全局配置，比如自定义格式化
      // vxeUI.formats.add
      // 增加编辑组件
      const components = globalShareState.getComponents();
      Object.keys(components).forEach((key: any) => {
        const comp = components[key];
        const modelPropName = modelPropNameMap[key] || 'value';
        vxeUI.renderer.add(key, {
          renderTableEdit(renderOpts, params) {
            const { row, column, $table } = params;
            return h(comp, {
              ...renderOpts.props,
              [modelPropName]: row[column.field],
              [`onUpdate:${modelPropName}`]: (value: any) => {
                params.row[params.column.field] = value;
                $table.updateStatus(params);
              },
            });
          },
          // 可编辑显示模板
          renderTableCell(renderOpts, params) {
            const { props } = renderOpts;
            const comp = (componentMap as any).get(renderOpts.name as any);
            const { column, row } = params;
            const value = get(row, column.field);
            return comp
              ? h(comp, {
                  ...props,
                  value,
                })
              : value;
          },
        });
      });
    // 这里可以自行扩展 vxe-table 的全局配置，比如自定义格式化
    // vxeUI.formats.add
  },
  useVbenForm,
});

export const useVbenVxeGrid = <T extends Record<string, any>>(
  ...rest: Parameters<typeof useGrid<T, ComponentType, ComponentPropsMap>>
) => useGrid<T, ComponentType, ComponentPropsMap>(...rest);

export type * from '@vben/plugins/vxe-table';
