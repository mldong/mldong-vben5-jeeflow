import { preferences } from '@vben/preferences';

import { defineStore } from 'pinia';

import { requestClient } from '#/api/request';

const getByDictType = (params: any) => {
  return requestClient.post('/sys/dict/getByDictType', params);
};
let pendingRequests: Record<string, boolean> = {}; // 请求缓存状态
interface DictState {
  cache: any; // 字典数据缓存
  /** 缓存里成品 label 是按哪种语言烘的；与当前语言不一致就整份丢掉 */
  locale: string;
}
export const useDictStore = defineStore('app-dict', {
  state: (): DictState => ({
    cache: {},
    locale: '',
  }),
  getters: {
    getDictData(state) {
      return (code: string) => {
        return state.cache[code] || [];
      };
    },
  },
  actions: {
    /**
     * 语言切换走的是 updatePreferences + loadLocaleMessages，不刷新页面，
     * 而缓存里存的是已经挑过语言的成品 label ⇒ 不换语言不清缓存，标签会一直停在旧语言。
     */
    syncLocale() {
      if (this.locale === preferences.app.locale) return;
      this.locale = preferences.app.locale;
      this.cache = {};
      pendingRequests = {};
    },
    requestData(code: string) {
      if (!code) return Promise.resolve([]);
      this.syncLocale();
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
            // 消费方一律读 label ⇒ 在这一处按当前语言投影，全站下拉/单选/复选同时生效
            const locale = preferences.app.locale;
            const rows = (res ?? []).map((item: any) => ({
              ...item,
              label: item?.ext?.i18n?.[locale] || item?.label,
            }));
            if (rows.length > 0) {
              this.cache[code] = rows;
            }
            resolve(rows);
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
