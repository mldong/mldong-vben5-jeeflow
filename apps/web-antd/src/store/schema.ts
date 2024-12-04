import { defineStore } from 'pinia';

import { devSchemaGetByTableName } from '#/api/dev/schema';

interface SchemaState {
  cache: any; // 元数据缓存
}
export const useSchemaStore = defineStore({
  id: 'app-schema',
  state: (): SchemaState => ({
    cache: {},
  }),
  getters: {
    getSchema(state) {
      return (code: string) => {
        const schema: any = state.cache[code] || {};
        if (Object.keys(schema).length > 0) {
          return {
            wrapperClass: 'grid-cols-12', // 24栅格,
            commonConfig: {
              formItemClass: 'col-span-12',
            },
            schema: schema.columns
              .filter((item: any) => item.ext.addHide !== true)
              .map((item: any) => {
                const res = {
                  fieldName: item.fieldName,
                  label: item.remark,
                  component: item.component,
                };
                if (res.component === 'Divider') {
                  // 分割线
                  return {
                    ...res,
                    formItemClass: 'col-span-12',
                    hideLabel: true,
                    renderComponentContent: () => {
                      return {
                        default: () => {
                          return item.remark;
                        },
                      };
                    },
                  };
                }
                return res;
              }),
          };
        }
        return schema;
      };
    },
  },
  actions: {
    requestData(code: string) {
      if (!code) return Promise.resolve({});
      return new Promise((resolve, reject) => {
        let dictData = this.cache[code];
        if (dictData) {
          let maxTime = 1000;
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
        this.cache[code] = {};
        devSchemaGetByTableName({
          tableName: code,
        })
          .then((res) => {
            this.cache[code] = res;
            resolve(res);
          })
          .catch((error) => {
            reject(error);
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete this.cache[code];
          });
      });
    },
  },
});
