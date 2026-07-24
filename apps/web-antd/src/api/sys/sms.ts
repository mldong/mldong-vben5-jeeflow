import { requestClient } from '#/api/request';

/**
 * 发送验证码（公开端点,无需登录）
 * @param data.phone 手机号
 * @param data.bizType 业务类型
 */
export async function sysSmsSendCode(data: { phone: string; bizType: number }) {
  return requestClient.post<{ taskId: string }>('/sys/sms/sendCode', data);
}

/**
 * 校验验证码（公开端点）
 * @param data.phone 手机号
 * @param data.bizType 业务类型
 * @param data.code 验证码
 */
export async function sysSmsVerifyCode(data: {
  phone: string;
  bizType: number;
  code: string;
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
  phone: string;
  bizType: number;
  params: Record<string, string>;
}) {
  return requestClient.post<{
    success: boolean;
    messageId?: string;
    errorMsg?: string;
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
  phones: string[];
  bizType: number;
  params: Record<string, string>;
}) {
  return requestClient.post<
    Array<{
      phone: string;
      success: boolean;
      messageId?: string;
      errorMsg?: string;
    }>
  >('/sys/sms/batchSendNotification', data);
}
