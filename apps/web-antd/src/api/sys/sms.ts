import { requestClient } from '#/api/request';

/**
 * 发送验证码（公开端点,无需登录）
 * @param data.phone 手机号
 * @param data.bizType 业务类型
 */
export async function sysSmsSendCode(data: { bizType: number; phone: string }) {
  return requestClient.post<{ taskId: string }>('/sys/sms/sendCode', data);
}

/**
 * 校验验证码（公开端点）
 * @param data.phone 手机号
 * @param data.bizType 业务类型
 * @param data.code 验证码
 */
export async function sysSmsVerifyCode(data: {
  bizType: number;
  code: string;
  phone: string;
}) {
  return requestClient.post<boolean>('/sys/sms/verifyCode', data);
}

/**
 * 发送通知短信（需 sys:sms:sendNotification 权限）
 * @param data.phone 手机号
 * @param data.bizType 业务类型
 * @param data.params 模板参数
 */
export async function sysSmsSendNotification(data: {
  bizType: number;
  params: Record<string, string>;
  phone: string;
}) {
  return requestClient.post<{
    errorMsg?: string;
    messageId?: string;
    success: boolean;
    taskId?: string;
  }>('/sys/sms/sendNotification', data);
}

/**
 * 批量发送通知短信（需 sys:sms:batchSendNotification 权限）
 * @param data.phones 手机号列表
 * @param data.bizType 业务类型
 * @param data.params 模板参数
 */
export async function sysSmsBatchSendNotification(data: {
  bizType: number;
  params: Record<string, string>;
  phones: string[];
}) {
  return requestClient.post<
    Array<{
      errorMsg?: string;
      messageId?: string;
      phone: string;
      success: boolean;
    }>
  >('/sys/sms/batchSendNotification', data);
}
