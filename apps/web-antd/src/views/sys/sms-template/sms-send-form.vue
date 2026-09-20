<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';

import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';
import { $t } from '@vben/locales';

import {
  Button,
  Input,
  message,
  Radio,
  RadioGroup,
  Space,
} from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  sysSmsBatchSendNotification,
  sysSmsSendNotification,
} from '#/api/sys/sms';

// 当前模式: 'single' 单条 / 'batch' 批量
const mode = ref<'batch' | 'single'>('single');

// 动态 params 行
const paramRows = ref<Array<{ key: string; value: string }>>([
  { key: '', value: '' },
]);

const formSchamas: VbenFormProps = {
  schema: [
    {
      fieldName: 'phone',
      label: $t('sys.smsTemplate.phone'),
      component: 'Input',
      rules: 'required',
      dependencies: {
        triggerFields: ['mode'],
        // 批量模式下隐藏
        show: (values: any) => values.mode === 'single' || !values.mode,
      },
    },
    {
      fieldName: 'phones',
      label: $t('sys.smsTemplate.phonesLabel'),
      component: 'Textarea',
      rules: 'required',
      dependencies: {
        triggerFields: ['mode'],
        // 单条模式下隐藏
        show: (values: any) => values.mode === 'batch',
      },
      componentProps: {
        rows: 4,
        placeholder: '13900000001\n13900000002\n13900000003',
      },
    },
    {
      fieldName: 'bizType',
      label: $t('sys.smsTemplate.bizType'),
      component: 'ApiDict',
      rules: 'selectRequired',
      componentProps: {
        code: 'sys_sms_biz_type',
        placeholder: $t('common.pleaseSelect', {
          field: $t('sys.smsTemplate.bizType'),
        }),
      },
    },
    {
      fieldName: 'params',
      label: $t('sys.smsTemplate.paramsLabel'),
      component: 'Input',
      dependencies: {
        show: false,
        triggerFields: ['params'],
      },
    },
  ],
};

const [SmsSendForm, formApi] = useVbenForm({
  showDefaultActions: false,
  ...formSchamas,
});

const [Modal, modalApi] = useVbenModal({
  onOpenChange(isOpen: boolean) {
    if (isOpen) {
      mode.value = modalApi.getData()?.mode ?? 'single';
      paramRows.value = [{ key: '', value: '' }];
      formApi.resetForm();
    }
  },
  onConfirm() {
    formApi.validate().then(async (e: any) => {
      if (!e.valid) return;
      const values = await formApi.getValues();

      // params 转 Map
      const params: Record<string, string> = {};
      for (const { key, value } of paramRows.value) {
        if (key) params[key] = value;
      }

      modalApi.setState({ loading: true, confirmLoading: true });
      try {
        if (mode.value === 'single') {
          const r = await sysSmsSendNotification({
            phone: values.phone,
            bizType: values.bizType,
            params,
          });
          if (r.success) {
            message.success(
              $t('sys.smsTemplate.sendSuccess', {
                messageId: r.messageId ?? '-',
              }),
            );
            modalApi.close();
          } else {
            message.error(
              $t('sys.smsTemplate.sendFailed', { errorMsg: r.errorMsg ?? '-' }),
            );
          }
        } else {
          const phones = (values.phones as string)
            .split(/[\n,;]/)
            .map((s) => s.trim())
            .filter(Boolean);
          const list = await sysSmsBatchSendNotification({
            phones,
            bizType: values.bizType,
            params,
          });
          const successCount = list.filter((r) => r.success).length;
          message.success(
            $t('sys.smsTemplate.batchSendResult', {
              total: list.length,
              success: successCount,
              fail: list.length - successCount,
            }),
          );
          modalApi.close();
        }
      } catch (error: any) {
        message.error(
          $t('sys.smsTemplate.requestError', {
            message: error?.message ?? error,
          }),
        );
      } finally {
        modalApi.setState({ loading: false, confirmLoading: false });
      }
    });
  },
});

function addParamRow() {
  paramRows.value.push({ key: '', value: '' });
}
function removeParamRow(idx: number) {
  paramRows.value.splice(idx, 1);
}

defineExpose(modalApi);
</script>

<template>
  <Modal
    :title="
      mode === 'single'
        ? $t('sys.smsTemplate.sendTitle')
        : $t('sys.smsTemplate.batchSendTitle')
    "
    class="w-[60%]"
  >
    <div style="margin-bottom: 12px">
      <RadioGroup v-model:value="mode" name="smsMode">
        <Radio value="single">{{ $t('sys.smsTemplate.single') }}</Radio>
        <Radio value="batch">{{ $t('sys.smsTemplate.batch') }}</Radio>
      </RadioGroup>
    </div>
    <SmsSendForm />
    <div style="margin-top: 12px">
      <div style="margin-bottom: 8px; font-weight: 500">
        {{ $t('sys.smsTemplate.paramsLabel') }}:
      </div>
      <Space direction="vertical" style="width: 100%">
        <Space
          v-for="(item, idx) in paramRows"
          :key="idx"
          style="width: 100%; margin-bottom: 6px"
        >
          <Input
            v-model:value="item.key"
            :placeholder="$t('sys.smsTemplate.paramKeyPlaceholder')"
            style="width: 180px"
          />
          <Input
            v-model:value="item.value"
            :placeholder="$t('sys.smsTemplate.paramValuePlaceholder')"
            style="width: 240px"
          />
          <Button danger @click="removeParamRow(idx)">
            {{ $t('common.delete') }}
          </Button>
        </Space>
        <Button @click="addParamRow">
          {{ $t('sys.smsTemplate.addParam') }}
        </Button>
      </Space>
    </div>
  </Modal>
</template>
