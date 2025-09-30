import { sm3 } from 'sm-crypto';

/**
 * 使用SM3算法加密密码
 * @param password - 原始密码
 * @param key - 后端返回的加密key
 * @returns 加密后的密码
 */
export const sm3Password = (password: string, key: string): string => {
  try {
    const hashData = sm3(password, {
      key,
    });
    return hashData;
  } catch (error) {
    console.error('SM3加密失败:', error);
    return password;
  }
};
