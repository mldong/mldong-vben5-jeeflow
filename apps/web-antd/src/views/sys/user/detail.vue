<script lang="ts" setup>
import { ref } from 'vue';

import { useVbenModal } from '@vben/common-ui';

import { Descriptions, DescriptionsItem } from 'ant-design-vue';

import { componentMap } from '#/components/View/componentMap';

const record = ref();
const [Modal, ModalApi] = useVbenModal({
  footer: false,
  onOpenChange(isOpen) {
    record.value = isOpen ? ModalApi.getData() : {};
  },
});
defineExpose(ModalApi);
</script>
<template>
  <div>
    <Modal class="w-[60%]" title="用户详情">
      <div class="desc-card">
        <Descriptions
          :column="24"
          :label-style="{ width: '120px' }"
          bordered
          title="基本信息"
        >
          <DescriptionsItem :span="12" label="用户名">
            {{ record.userName }}
          </DescriptionsItem>
          <DescriptionsItem :span="12" label="姓名">
            {{ record.realName }}
          </DescriptionsItem>
          <DescriptionsItem :span="12" label="昵称">
            {{ record.nickName }}
          </DescriptionsItem>
          <DescriptionsItem :span="12" label="性别">
            <component
              :is="(componentMap as any).get('ApiDict')"
              :value="record.sex"
              code="sex"
            />
          </DescriptionsItem>
          <DescriptionsItem :span="12" label="邮箱">
            {{ record.email }}
          </DescriptionsItem>
          <DescriptionsItem :span="12" label="手机号码">
            {{ record.mobilePhone }}
          </DescriptionsItem>
        </Descriptions>
        <Descriptions
          :column="24"
          :label-style="{ width: '120px' }"
          bordered
          title="其他信息"
        >
          <DescriptionsItem :span="12" label="所属部门">
            <component
              :is="(componentMap as any).get('ApiTreeSelect')"
              :value="record.deptId"
              api="/sys/dept/tree"
            />
          </DescriptionsItem>
          <DescriptionsItem :span="12" label="所属岗位">
            <component
              :is="(componentMap as any).get('ApiSelect')"
              :value="record.postId"
              api="/sys/post/select"
            />
          </DescriptionsItem>
          <DescriptionsItem :span="24" label="联系电话">
            {{ record.tel }}
          </DescriptionsItem>
          <DescriptionsItem :span="24" label="备注">
            {{ record.remark }}
          </DescriptionsItem>
        </Descriptions>
      </div>
    </Modal>
  </div>
</template>
<style scoped lang="less">
@import '#/assets/styles/common-detail.less';
</style>
