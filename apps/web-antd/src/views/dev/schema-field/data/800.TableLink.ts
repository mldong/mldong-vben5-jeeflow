import { $t } from '@vben/locales';

export default {
  label: $t('dev.fieldType.TableLink.label'),
  value: 'TableLink',
  type: 'display',
  props: [
    {
      fieldName: 'ext.routeName',
      label: $t('dev.fieldType.TableLink.routeNameLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.TableLink.routeNameLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.routePath',
      label: $t('dev.fieldType.TableLink.routePathLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.TableLink.routePathLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.label',
      label: $t('dev.fieldType.TableLink.displayTextLabel'),
      component: 'Input',
      formItemClass: 'col-span-6',
      detailSpan: 6,
      componentProps: {
        placeholder: $t('common.pleaseInput', {
          field: $t('dev.fieldType.TableLink.displayTextLabel'),
        }),
      },
    },
    {
      fieldName: 'ext.queryParams',
      label: $t('dev.fieldType.TableLink.queryParamsLabel'),
      component: 'KeyValueEditor',
      formItemClass: 'col-span-12',
      detailSpan: 12,
      componentProps: {},
    },
  ],
};
