import { defineStore } from 'pinia';

import { requestClient } from '#/api/request';

const getByDictType = (params: any) => {
  return requestClient.post('/sys/dict/getByDictType', params);
};
const pendingRequests: Record<string, boolean> = {}; // 请求缓存状态
interface DictState {
  cache: any; // 字典数据缓存
}
export const useDictStore = defineStore('app-dict', {
  state: (): DictState => ({
    cache: {},
  }),
  getters: {
    getDictData(state) {
      return (code: string) => {
        return state.cache[code] || [];
      };
    },
  },
  actions: {
    requestData(code: string) {
      if (!code) return Promise.resolve([]);
      return new Promise((resolve, reject) => {
        let dictData = this.cache[code];
        if (pendingRequests[code]) {
          let maxTime = 300; // 相当于30s
          const timerFun = () => {
            dictData = this.cache[code];
            if (dictData.length > 0) {
              resolve(dictData);
            } else {
              maxTime--;
              if (maxTime <= 0) {
                resolve(dictData);
              } else {
                setTimeout(() => {
                  timerFun();
                }, 100);
              }
            }
          };
          timerFun();
          return;
        }
        this.cache[code] = [];
        pendingRequests[code] = true;
        getByDictType({
          dictType: code,
        })
          .then((res) => {
            if (res.length > 0) {
              this.cache[code] = res;
            }
            resolve(res);
          })
          .catch((error) => {
            reject(error);
          })
          .finally(() => {
            pendingRequests[code] = false;
          });
      });
    },
  },
});
