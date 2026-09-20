<script lang="ts" setup>
import type {
  WorkbenchProjectItem,
  WorkbenchQuickNavItem,
  WorkbenchTodoItem,
  WorkbenchTrendItem,
} from '@vben/common-ui';

import { ref } from 'vue';
import { useRouter } from 'vue-router';

import {
  AnalysisChartCard,
  WorkbenchHeader,
  WorkbenchProject,
  WorkbenchQuickNav,
  WorkbenchTodo,
  WorkbenchTrends,
} from '@vben/common-ui';
import { preferences } from '@vben/preferences';
import { useUserStore } from '@vben/stores';
import { openWindow } from '@vben/utils';

import { $t } from '#/locales';

import AnalyticsVisitsSource from '../analytics/analytics-visits-source.vue';

const userStore = useUserStore();

// 这是一个示例数据，实际项目中需要根据实际情况进行调整
// url 也可以是内部路由，在 navTo 方法中识别处理，进行内部跳转
// 例如：url: /dashboard/workspace
const projectItems: WorkbenchProjectItem[] = [
  {
    color: '',
    content: $t('dashboard.workspace.project.content1'),
    date: '2021-04-01',
    group: $t('dashboard.workspace.project.group.openSource'),
    icon: 'carbon:logo-github',
    title: 'Github',
    url: 'https://github.com',
  },
  {
    color: '#3fb27f',
    content: $t('dashboard.workspace.project.content2'),
    date: '2021-04-01',
    group: $t('dashboard.workspace.project.group.algorithm'),
    icon: 'ion:logo-vue',
    title: 'Vue',
    url: 'https://vuejs.org',
  },
  {
    color: '#e18525',
    content: $t('dashboard.workspace.project.content3'),
    date: '2021-04-01',
    group: $t('dashboard.workspace.project.group.slacking'),
    icon: 'ion:logo-html5',
    title: 'Html5',
    url: 'https://developer.mozilla.org/zh-CN/docs/Web/HTML',
  },
  {
    color: '#bf0c2c',
    content: $t('dashboard.workspace.project.content4'),
    date: '2021-04-01',
    group: 'UI',
    icon: 'ion:logo-angular',
    title: 'Angular',
    url: 'https://angular.io',
  },
  {
    color: '#00d8ff',
    content: $t('dashboard.workspace.project.content5'),
    date: '2021-04-01',
    group: $t('dashboard.workspace.project.group.techie'),
    icon: 'bx:bxl-react',
    title: 'React',
    url: 'https://reactjs.org',
  },
  {
    color: '#EBD94E',
    content: $t('dashboard.workspace.project.content6'),
    date: '2021-04-01',
    group: $t('dashboard.workspace.project.group.architecture'),
    icon: 'ion:logo-javascript',
    title: 'Js',
    url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript',
  },
];

// 同样，这里的 url 也可以使用以 http 开头的外部链接
const quickNavItems: WorkbenchQuickNavItem[] = [
  {
    color: '#1fdaca',
    icon: 'ion:home-outline',
    title: $t('dashboard.workspace.quickNav.home'),
    url: '/',
  },
  {
    color: '#bf0c2c',
    icon: 'ion:grid-outline',
    title: $t('dashboard.workspace.quickNav.dashboard'),
    url: '/dashboard',
  },
  {
    color: '#e18525',
    icon: 'ion:layers-outline',
    title: $t('dashboard.workspace.quickNav.components'),
    url: '/demos/features/icons',
  },
  {
    color: '#3fb27f',
    icon: 'ion:settings-outline',
    title: $t('dashboard.workspace.quickNav.system'),
    url: '/demos/features/login-expired', // 这里的 URL 是示例，实际项目中需要根据实际情况进行调整
  },
  {
    color: '#4daf1bc9',
    icon: 'ion:key-outline',
    title: $t('dashboard.workspace.quickNav.access'),
    url: '/demos/access/page-control',
  },
  {
    color: '#00d8ff',
    icon: 'ion:bar-chart-outline',
    title: $t('dashboard.workspace.quickNav.charts'),
    url: '/analytics',
  },
];

const todoItems = ref<WorkbenchTodoItem[]>([
  {
    completed: false,
    content: $t('dashboard.workspace.todo.reviewCodeContent'),
    date: '2024-07-30 11:00:00',
    title: $t('dashboard.workspace.todo.reviewCodeTitle'),
  },
  {
    completed: true,
    content: $t('dashboard.workspace.todo.optimizePerformanceContent'),
    date: '2024-07-30 11:00:00',
    title: $t('dashboard.workspace.todo.optimizePerformanceTitle'),
  },
  {
    completed: false,
    content: $t('dashboard.workspace.todo.securityCheckContent'),
    date: '2024-07-30 11:00:00',
    title: $t('dashboard.workspace.todo.securityCheckTitle'),
  },
  {
    completed: false,
    content: $t('dashboard.workspace.todo.updateDepsContent'),
    date: '2024-07-30 11:00:00',
    title: $t('dashboard.workspace.todo.updateDepsTitle'),
  },
  {
    completed: false,
    content: $t('dashboard.workspace.todo.fixUiContent'),
    date: '2024-07-30 11:00:00',
    title: $t('dashboard.workspace.todo.fixUiTitle'),
  },
]);
const trendItems: WorkbenchTrendItem[] = [
  {
    avatar: 'svg:avatar-1',
    content: $t('dashboard.workspace.trends.createdProject', [
      $t('dashboard.workspace.project.group.openSource'),
      'Vue',
    ]),
    date: $t('dashboard.workspace.trends.time.justNow'),
    title: $t('dashboard.workspace.trends.name.william'),
  },
  {
    avatar: 'svg:avatar-2',
    content: $t('dashboard.workspace.trends.followed', [
      $t('dashboard.workspace.trends.name.william'),
    ]),
    date: $t('dashboard.workspace.trends.time.oneHourAgo'),
    title: $t('dashboard.workspace.trends.name.irving'),
  },
  {
    avatar: 'svg:avatar-3',
    content: $t('dashboard.workspace.trends.postedMoment', [
      $t('dashboard.workspace.trends.moment'),
    ]),
    date: $t('dashboard.workspace.trends.time.oneDayAgo'),
    title: $t('dashboard.workspace.trends.name.chris'),
  },
  {
    avatar: 'svg:avatar-4',
    content: $t('dashboard.workspace.trends.publishedArticle', [
      $t('dashboard.workspace.trends.article.vitePlugin'),
    ]),
    date: $t('dashboard.workspace.trends.time.twoDaysAgo'),
    title: 'Vben',
  },
  {
    avatar: 'svg:avatar-1',
    content: $t('dashboard.workspace.trends.repliedQuestion', [
      $t('dashboard.workspace.trends.name.jack'),
      $t('dashboard.workspace.trends.question.projectOptimization'),
    ]),
    date: $t('dashboard.workspace.trends.time.threeDaysAgo'),
    title: $t('dashboard.workspace.trends.name.peter'),
  },
  {
    avatar: 'svg:avatar-2',
    content: $t('dashboard.workspace.trends.closedQuestion', [
      $t('dashboard.workspace.trends.question.runProject'),
    ]),
    date: $t('dashboard.workspace.trends.time.oneWeekAgo'),
    title: $t('dashboard.workspace.trends.name.jack'),
  },
  {
    avatar: 'svg:avatar-3',
    content: $t('dashboard.workspace.trends.postedMoment', [
      $t('dashboard.workspace.trends.moment'),
    ]),
    date: $t('dashboard.workspace.trends.time.oneWeekAgo'),
    title: $t('dashboard.workspace.trends.name.william'),
  },
  {
    avatar: 'svg:avatar-4',
    content: $t('dashboard.workspace.trends.pushedCode', ['Github']),
    date: '2021-04-01 20:00',
    title: $t('dashboard.workspace.trends.name.william'),
  },
  {
    avatar: 'svg:avatar-4',
    content: $t('dashboard.workspace.trends.publishedArticle', [
      $t('dashboard.workspace.trends.article.adminVben'),
    ]),
    date: '2021-03-01 20:00',
    title: 'Vben',
  },
];

const router = useRouter();

// 这是一个示例方法，实际项目中需要根据实际情况进行调整
// This is a sample method, adjust according to the actual project requirements
function navTo(nav: WorkbenchProjectItem | WorkbenchQuickNavItem) {
  if (nav.url?.startsWith('http')) {
    openWindow(nav.url);
    return;
  }
  if (nav.url?.startsWith('/')) {
    router.push(nav.url).catch((error) => {
      console.error('Navigation failed:', error);
    });
  } else {
    console.warn(`Unknown URL for navigation item: ${nav.title} -> ${nav.url}`);
  }
}
</script>

<template>
  <div class="p-5">
    <WorkbenchHeader
      :avatar="userStore.userInfo?.avatar || preferences.app.defaultAvatar"
    >
      <template #title>
        {{
          $t('dashboard.workspace.header.greeting', [
            userStore.userInfo?.realName,
          ])
        }}
      </template>
      <template #description>
        {{ $t('dashboard.workspace.header.weather') }}
      </template>
    </WorkbenchHeader>

    <div class="mt-5 flex flex-col lg:flex-row">
      <div class="mr-4 w-full lg:w-3/5">
        <WorkbenchProject
          :items="projectItems"
          :title="$t('dashboard.workspace.project.title')"
          @click="navTo"
        />
        <WorkbenchTrends
          :items="trendItems"
          class="mt-5"
          :title="$t('dashboard.workspace.trends.title')"
        />
      </div>
      <div class="w-full lg:w-2/5">
        <WorkbenchQuickNav
          :items="quickNavItems"
          class="mt-5 lg:mt-0"
          :title="$t('dashboard.workspace.quickNav.title')"
          @click="navTo"
        />
        <WorkbenchTodo
          :items="todoItems"
          class="mt-5"
          :title="$t('dashboard.workspace.todo.title')"
        />
        <AnalysisChartCard
          class="mt-5"
          :title="$t('dashboard.analytics.visitsSource.title')"
        >
          <AnalyticsVisitsSource />
        </AnalysisChartCard>
      </div>
    </div>
  </div>
</template>
