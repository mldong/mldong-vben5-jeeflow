<script lang="ts" setup>
import type { VbenFormProps } from '#/adapter/form';

import { reactive, ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import {
  Input,
  Button,
  message,
  Radio,
  RadioGroup,
  Space,
} from 'ant-design-vue';

import { useVbenForm } from '#/adapter/form';
import {
  sysSmsSendNotification,
  sysSmsBatchSendNotification,
} from '#/api/sys/sms';

// 当前模式: 'single' 单条 / 'batch' 批量
const mode = ref<'single' | 'batch'>('single');

// 动态 params 行
const paramRows = ref<Array<{ key: string; value: string }>>([
  { key: '', value: '' },
]);

const formSchamas: VbenFormProps = {
  schema: [
    {
      fieldName: 'phone',
      label: '手机号',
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
      label: '手机号列表(换行/逗号/分号分隔)',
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
      label: '业务类型',
      component: 'ApiDict',
      rules: 'selectRequired',
      componentProps: {
        code: 'sys_sms_biz_type',
        placeholder: '请选择业务类型',
      },
    },
    {
      fieldName: 'params',
      label: '模板参数',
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
            message.success(`发送成功,messageId=${r.messageId ?? '-'}`);
            modalApi.close();
          } else {
            message.error(`发送失败:${r.errorMsg ?? '-'}`);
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
            `共 ${list.length} 条,成功 ${successCount},失败 ${list.length - successCount}`,
          );
          modalApi.close();
        }
      } catch (err: any) {
        message.error(`请求异常:${err?.message ?? err}`);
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

const customState = reactive({ mode: 'single' });

defineExpose(modalApi);
</script>

<template>
  <Modal
    :title="mode === 'single' ? '发送通知短信' : '批量发送通知短信'"
    class="w-[60%]"
  >
    <div style="margin-bottom: 12px">
      <RadioGroup v-model:value="mode" name="smsMode">
        <Radio value="single">单条</Radio>
        <Radio value="batch">批量</Radio>
      </RadioGroup>
    </div>
    <SmsSendForm />
    <div style="margin-top: 12px">
      <div style="margin-bottom: 8px; font-weight: 500">模板参数:</div>
      <Space direction="vertical" style="width: 100%">
        <Space
          v-for="(item, idx) in paramRows"
          :key="idx"
          style="width: 100%; margin-bottom: 6px"
        >
          <Input
            v-model:value="item.key"
            placeholder="参数名(模板占位 key)"
            style="width: 180px"
          />
          <Input
            v-model:value="item.value"
            placeholder="参数值"
            style="width: 240px"
          />
          <Button danger @click="removeParamRow(idx)">删除</Button>
        </Space>
        <Button @click="addParamRow">+ 添加参数</Button>
      </Space>
    </div>
  </Modal>
</template>
