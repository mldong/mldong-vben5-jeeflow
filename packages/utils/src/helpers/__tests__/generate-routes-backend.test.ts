import type { RouteRecordRaw } from 'vue-router';

import type { GenerateMenuAndRoutesOptions } from '@vben-core/typings';

import { describe, expect, it } from 'vitest';

import { generateRoutesByBackend } from '../generate-routes-backend';

const FrontendDesigner = { render: () => null };
const BackendPage = { render: () => null };

function createOptions(
  menuRoutes: GenerateMenuAndRoutesOptions['fetchMenuListAsync'] extends () => Promise<
    infer T
  >
    ? T
    : never,
  routes: RouteRecordRaw[],
): GenerateMenuAndRoutesOptions {
  return {
    fetchMenuListAsync: async () => menuRoutes,
    pageMap: {
      '/dev/schema/schema-designer.vue': FrontendDesigner,
      '/backend/page.vue': BackendPage,
    },
    router: {} as GenerateMenuAndRoutesOptions['router'],
    routes,
  };
}

describe('generateRoutesByBackend', () => {
  it('fills a missing component from the frontend route with the same name', async () => {
    const options = createOptions(
      [
        {
          component: '',
          meta: { hideInMenu: true },
          name: 'dev:schema:designer',
          path: '/dev/schema/designer',
        },
      ],
      [
        {
          component: FrontendDesigner,
          name: 'dev:schema:designer',
          path: '/dev/schema/designer',
        },
      ],
    );

    const routes = await generateRoutesByBackend(options);

    expect(routes[0]?.component).toBe(FrontendDesigner);
  });

  it('fills a missing component by path when the backend route has no name', async () => {
    const options = createOptions(
      [{ component: '', path: '/dev/schema/designer' }],
      [
        {
          component: FrontendDesigner,
          name: 'dev:schema:designer',
          path: '/dev/schema/designer',
        },
      ],
    );

    const routes = await generateRoutesByBackend(options);

    expect(routes[0]?.component).toBe(FrontendDesigner);
  });

  it('keeps an explicit backend component', async () => {
    const options = createOptions(
      [
        {
          component: '/backend/page.vue',
          name: 'backend:page',
          path: '/backend/page',
        },
      ],
      [
        {
          component: FrontendDesigner,
          name: 'backend:page',
          path: '/backend/page',
        },
      ],
    );

    const routes = await generateRoutesByBackend(options);

    expect(routes[0]?.component).toBe(BackendPage);
  });
});
