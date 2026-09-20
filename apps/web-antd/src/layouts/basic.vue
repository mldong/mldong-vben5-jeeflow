<script lang="ts" setup>
import type { NotificationItem } from '@vben/layouts';

import { computed, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import { AuthenticationLoginExpiredModal } from '@vben/common-ui';
import { VBEN_DOC_URL, VBEN_GITHUB_URL } from '@vben/constants';
import { useTabs, useWatermark } from '@vben/hooks';
import {
  BookOpenText,
  CircleHelp,
  SvgGiteeIcon,
  UserOutlined,
} from '@vben/icons';
import {
  BasicLayout,
  LockScreen,
  Notification,
  UserDropdown,
} from '@vben/layouts';
import { preferences, usePreferences } from '@vben/preferences';
import { useAccessStore, useUserStore } from '@vben/stores';
import { openWindow } from '@vben/utils';

import { message } from 'ant-design-vue';

import {
  sysMessagePage,
  sysMessageRemove,
  sysMessageSetRead,
} from '#/api/sys/message';
import { unPlayUser } from '#/api/sys/user';
import { $t } from '#/locales';
import { useAuthStore } from '#/store';
import LoginForm from '#/views/_core/authentication/login.vue';

import Ad from './ad.vue';

const notifications = ref<NotificationItem[]>([]);

const router = useRouter();
const userStore = useUserStore();
const authStore = useAuthStore();
const accessStore = useAccessStore();
const { destroyWatermark, updateWatermark } = useWatermark();
const { isDark } = usePreferences();
const showDot = computed(() =>
  notifications.value.some((item) => !item.isRead),
);
const menus = computed(() => [
  // {
  //   handler: () => {
  //     router.push({ name: 'Profile' });
  //   },
  //   icon: 'lucide:user',
  //   text: $t('page.auth.profile'),
  // },
  {
    handler: () => {
      openWindow(VBEN_DOC_URL, {
        target: '_blank',
      });
    },
    icon: BookOpenText,
    text: $t('ui.widgets.document'),
  },
  {
    handler: () => {
      router.push({
        name: 'sys:personal',
      });
    },
    icon: UserOutlined,
    text: $t('page.auth.profile'),
  },
  {
    handler: () => {
      openWindow(VBEN_GITHUB_URL, {
        target: '_blank',
      });
    },
    icon: SvgGiteeIcon,
    text: $t('common.gitee'),
  },
  {
    handler: () => {
      openWindow(`${VBEN_GITHUB_URL}/issues`, {
        target: '_blank',
      });
    },
    icon: CircleHelp,
    text: $t('ui.widgets.qa'),
  },
]);

const avatar = computed(() => {
  return userStore.userInfo?.avatar ?? preferences.app.defaultAvatar;
});

async function handleLogout() {
  await authStore.logout(false);
}
function handleLogoutPlay() {
  unPlayUser({}).then((data) => {
    accessStore.setAccessToken(data.token);
    accessStore.setRefreshToken(data.refreshToken);
    message.success($t('common.exitPlaySuccess'));
    const { closeCurrentTab } = useTabs();
    closeCurrentTab();
    setTimeout(() => {
      location.reload();
    }, 600);
  });
}
function handleNoticeClear() {
  sysMessageSetRead({
    ids: [],
  }).then(() => {
    notifications.value = [];
  });
}

function markRead(id: number | string) {
  sysMessageSetRead({
    ids: [id],
  }).then(() => {
    const item = notifications.value.find((item) => item.id === id);
    if (item) {
      item.isRead = true;
    }
  });
}
function remove(id: number | string) {
  sysMessageRemove({
    ids: [id],
  }).then(() => {
    notifications.value = notifications.value.filter((item) => item.id !== id);
  });
}

function handleMakeAll() {
  sysMessageSetRead({
    ids: [],
  }).then(() => {
    notifications.value.forEach((item) => (item.isRead = true));
  });
}
function handleViewAll() {
  router.push({
    name: 'sys:message',
  });
}

const handleClick = (item: NotificationItem) => {
  // 如果通知项有链接，点击时跳转
  if (item.link) {
    navigateTo(item.link, item.query, item.state);
  }
};

function navigateTo(
  link: string,
  query?: Record<string, any>,
  state?: Record<string, any>,
) {
  if (link.startsWith('http://') || link.startsWith('https://')) {
    // 外部链接，在新标签页打开
    window.open(link, '_blank');
  } else {
    // 内部路由链接，支持 query 参数和 state
    router.push({
      path: link,
      query: query || {},
      state,
    });
  }
}

watch(
  () => ({
    enable: preferences.app.watermark,
    content: preferences.app.watermarkContent,
    isDark: isDark.value,
  }),
  async ({ enable, content, isDark: isDarkValue }) => {
    if (enable) {
      const watermarkColor = isDarkValue
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(0, 0, 0, 0.12)';

      await updateWatermark({
        advancedStyle: {
          colorStops: [
            {
              color: watermarkColor,
              offset: 0,
            },
            {
              color: watermarkColor,
              offset: 1,
            },
          ],
          type: 'linear',
        },
        content:
          content ||
          `${userStore.userInfo?.username} - ${userStore.userInfo?.realName}`,
      });
    } else {
      destroyWatermark();
    }
  },
  {
    immediate: true,
  },
);
onMounted(() => {
  sysMessagePage({
    pageSize: 5,
    m_EQ_isRead: 0,
  }).then((res) => {
    // 将API返回的数据结构转换为通知组件所需的数据格式
    if (res?.rows && Array.isArray(res.rows)) {
      const convertedNotifications = res.rows.map((message: any) => {
        let link = message.url;
        const query: any = {};

        // 判断是否为外部链接
        if (
          !(
            message.url &&
            (message.url.startsWith('http://') ||
              message.url.startsWith('https://'))
          )
        ) {
          // 是内部链接，解析URL并提取查询参数
          try {
            // 添加一个基础URL用于解析相对路径
            const fullUrl = message.url.startsWith('/')
              ? new URL(message.url, window.location.origin).href
              : message.url;

            const urlObj = new URL(fullUrl);
            link = urlObj.pathname; // 获取路径部分

            // 提取查询参数
            for (const [key, value] of urlObj.searchParams) {
              query[key] = value;
            }
          } catch (error) {
            // 如果URL解析失败，保持原样
            console.warn('Failed to parse URL:', message.url, error);
            link = message.url;
          }
        }

        return {
          id: message.id,
          avatar: message.avatar || preferences.app.defaultAvatar, // 可以根据实际情况设置头像
          date: message.createTime, // 使用消息创建时间
          isRead: message.isRead === 1 || message.isRead === true, // 根据实际字段判断是否已读
          message: message.content, // 消息内容
          title: message.title, // 消息标题
          link, // 解析后的链接路径
          query: {
            ...query,
            ...message.ext?.query,
          }, // 解析出的查询参数
          state: message.ext?.state,
        };
      });

      // 替换原有的模拟数据
      notifications.value = convertedNotifications;
    }
  });
});
</script>

<template>
  <BasicLayout @clear-preferences-and-logout="handleLogout">
    <template #user-dropdown>
      <UserDropdown
        :avatar
        :menus
        :text="userStore.userInfo?.realName"
        description="ann.vben@gmail.com"
        tag-text="Pro"
        @logout="handleLogout"
        @logout-play="handleLogoutPlay"
        @clear-preferences-and-logout="handleLogout"
      />
    </template>
    <template #notification>
      <Notification
        :dot="showDot"
        :notifications="notifications"
        @clear="handleNoticeClear"
        @read="(item) => item.id && markRead(item.id)"
        @remove="(item) => item.id && remove(item.id)"
        @make-all="handleMakeAll"
        @view-all="handleViewAll"
        @on-click="handleClick"
      />
    </template>
    <template #extra>
      <AuthenticationLoginExpiredModal
        v-model:open="accessStore.loginExpired"
        :avatar
      >
        <LoginForm />
      </AuthenticationLoginExpiredModal>
      <Ad />
    </template>
    <template #lock-screen>
      <LockScreen :avatar @to-login="handleLogout" />
    </template>
  </BasicLayout>
</template>
