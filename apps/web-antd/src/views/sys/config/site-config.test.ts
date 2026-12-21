import { describe, expect, it } from 'vitest';

import {
  createDefaultSiteConfigModel,
  isValidExternalLink,
  isValidSiteAssetUrl,
  parseSiteConfigModel,
  resolveSiteAssetUrl,
  serializeSiteConfigModel,
  SITE_ASSET_OBJECT_TYPE,
  SITE_CONFIG_CODE,
  validateSiteConfigPayload,
} from './site-config';

describe('site config model', () => {
  it('exposes constants and an empty default model', () => {
    expect(SITE_CONFIG_CODE).toBe('PUBLIC_SITE_CONFIG');
    expect(SITE_ASSET_OBJECT_TYPE).toBe('site');
    expect(createDefaultSiteConfigModel()).toEqual({
      copyright: { extra: {} },
      extra: {},
      favicon: '',
      logo: '',
      logoDark: '',
      loginDesc: '',
      loginTitle: '',
      title: '',
    });
  });

  it('parses valid config, trims strings and preserves unknown keys', () => {
    const model = parseSiteConfigModel(
      JSON.stringify({
        title: ' 明道低代码 ',
        logo: 'site/202612/logo.png',
        logoDark: 'https://cdn.example.com/logo-dark.png',
        favicon: '/uploadfiles/site/favicon.png',
        loginTitle: ' 欢迎 ',
        loginDesc: ' 描述 ',
        copyright: {
          enable: false,
          companyName: ' 明道 ',
          companySiteLink: 'https://www.mldong.com',
          date: '2026',
          icp: ' 粤ICP备1号 ',
          icpLink: 'https://beian.miit.gov.cn/',
          futureField: 'keep-me',
        },
        futureTop: { nested: true },
      }),
    );
    expect(model.title).toBe('明道低代码');
    expect(model.logo).toBe('site/202612/logo.png');
    expect(model.logoDark).toBe('https://cdn.example.com/logo-dark.png');
    expect(model.favicon).toBe('/uploadfiles/site/favicon.png');
    expect(model.loginTitle).toBe('欢迎');
    expect(model.loginDesc).toBe('描述');
    expect(model.copyright.enable).toBe(false);
    expect(model.copyright.companyName).toBe('明道');
    expect(model.copyright.companySiteLink).toBe('https://www.mldong.com');
    expect(model.copyright.icp).toBe('粤ICP备1号');
    expect(model.copyright.extra).toEqual({ futureField: 'keep-me' });
    expect(model.extra).toEqual({ futureTop: { nested: true } });

    const serialized = JSON.parse(serializeSiteConfigModel(model));
    expect(serialized).toMatchObject({
      title: '明道低代码',
      logo: 'site/202612/logo.png',
      logoDark: 'https://cdn.example.com/logo-dark.png',
      favicon: '/uploadfiles/site/favicon.png',
      loginTitle: '欢迎',
      loginDesc: '描述',
      futureTop: { nested: true },
      copyright: {
        enable: false,
        companyName: '明道',
        companySiteLink: 'https://www.mldong.com',
        date: '2026',
        icp: '粤ICP备1号',
        icpLink: 'https://beian.miit.gov.cn/',
        futureField: 'keep-me',
      },
    });
  });

  it('omits empty fields and handles invalid or empty raw values', () => {
    const model = createDefaultSiteConfigModel();
    model.title = '  ';
    model.logo = '';
    model.copyright.enable = undefined;
    expect(serializeSiteConfigModel(model)).toBe('{}');

    expect(parseSiteConfigModel('')).toEqual(createDefaultSiteConfigModel());
    expect(parseSiteConfigModel('not-json')).toEqual(
      createDefaultSiteConfigModel(),
    );
    expect(parseSiteConfigModel('[]')).toEqual(createDefaultSiteConfigModel());
  });

  it('validates site asset urls and external links', () => {
    expect(
      isValidSiteAssetUrl('https://example.com/uploadfiles/site/a.png'),
    ).toBe(true);
    expect(isValidSiteAssetUrl('http://example.com/a.png')).toBe(true);
    expect(isValidSiteAssetUrl('/uploadfiles/site/a.png')).toBe(true);
    expect(isValidSiteAssetUrl('site/202612/a.png')).toBe(true);
    expect(isValidSiteAssetUrl('mldong/202612/a.png')).toBe(true);
    expect(isValidSiteAssetUrl('https://example.com/a.png')).toBe(true);

    expect(isValidSiteAssetUrl('')).toBe(false);
    expect(isValidSiteAssetUrl('   ')).toBe(false);
    expect(isValidSiteAssetUrl(123)).toBe(false);
    expect(isValidSiteAssetUrl('javascript:alert(1)')).toBe(false);
    expect(isValidSiteAssetUrl('data:image/png;base64,xxx')).toBe(false);
    expect(isValidSiteAssetUrl('blob:https://example.com/x')).toBe(false);
    expect(isValidSiteAssetUrl('//cdn.example.com/a.png')).toBe(false);
    expect(isValidSiteAssetUrl('site/a b.png')).toBe(false);
    expect(isValidSiteAssetUrl('site/../secret.png')).toBe(false);
    expect(isValidSiteAssetUrl('/uploadfiles/site/..%2fsecret.png')).toBe(
      false,
    );
    expect(isValidSiteAssetUrl('/uploadfiles/site/%2e%2e/secret.png')).toBe(
      false,
    );
    expect(isValidSiteAssetUrl(String.raw`site/a\b.png`)).toBe(false);
    expect(isValidSiteAssetUrl(`/uploadfiles/${'a'.repeat(500)}`)).toBe(false);
    expect(isValidSiteAssetUrl('/')).toBe(false);
    expect(isValidSiteAssetUrl('./a.png')).toBe(false);
    expect(isValidSiteAssetUrl('https://')).toBe(false);

    expect(isValidExternalLink('')).toBe(true);
    expect(isValidExternalLink('  ')).toBe(true);
    expect(isValidExternalLink('https://www.mldong.com')).toBe(true);
    expect(isValidExternalLink('http://localhost:8080/a')).toBe(true);
    expect(isValidExternalLink('javascript:alert(1)')).toBe(false);
    expect(isValidExternalLink('ftp://example.com')).toBe(false);
    expect(isValidExternalLink('www.mldong.com')).toBe(false);
    expect(isValidExternalLink('https://example.com/a b')).toBe(false);
  });

  it('validates payloads and reports field errors', () => {
    expect(validateSiteConfigPayload('')).toBeNull();
    expect(validateSiteConfigPayload('   ')).toBeNull();
    expect(validateSiteConfigPayload('{}')).toBeNull();
    expect(validateSiteConfigPayload('not-json')).toEqual({
      type: 'jsonInvalid',
    });
    expect(validateSiteConfigPayload('[]')).toEqual({
      type: 'objectRequired',
    });
    expect(validateSiteConfigPayload('"str"')).toEqual({
      type: 'objectRequired',
    });

    const valid = JSON.stringify({
      title: 'Title',
      logo: 'site/202612/logo.png',
      logoDark: 'https://example.com/uploadfiles/site/logo-dark.png',
      favicon: '/uploadfiles/site/favicon.png',
      loginTitle: 'Login',
      loginDesc: 'Desc',
      copyright: {
        enable: true,
        companyName: 'Company',
        companySiteLink: 'https://www.mldong.com',
        date: '2026',
        icp: 'ICP',
        icpLink: 'https://beian.miit.gov.cn/',
      },
      futureTop: 'ignored',
    });
    expect(validateSiteConfigPayload(valid)).toBeNull();

    expect(validateSiteConfigPayload('{"title": 1}')).toEqual({
      field: 'title',
      type: 'fieldTypeInvalid',
    });
    expect(validateSiteConfigPayload('{"logo": 1}')).toEqual({
      field: 'logo',
      type: 'fieldTypeInvalid',
    });
    expect(
      validateSiteConfigPayload('{"favicon": "javascript:alert(1)"}'),
    ).toEqual({
      field: 'favicon',
      type: 'urlInvalid',
    });
    expect(
      validateSiteConfigPayload(
        JSON.stringify({ logo: `/uploadfiles/${'a'.repeat(500)}` }),
      ),
    ).toEqual({ field: 'logo', max: 500, type: 'tooLong' });
    expect(validateSiteConfigPayload('{"logo": ""}')).toBeNull();
    expect(validateSiteConfigPayload('{"copyright": "x"}')).toEqual({
      field: 'copyright',
      type: 'fieldTypeInvalid',
    });
    expect(validateSiteConfigPayload('{"copyright":{"enable":"yes"}}')).toEqual(
      {
        field: 'copyright.enable',
        type: 'fieldTypeInvalid',
      },
    );
    expect(
      validateSiteConfigPayload('{"copyright":{"companyName":1}}'),
    ).toEqual({
      field: 'copyright.companyName',
      type: 'fieldTypeInvalid',
    });
    expect(
      validateSiteConfigPayload(
        '{"copyright":{"companySiteLink":"javascript:alert(1)"}}',
      ),
    ).toEqual({ field: 'copyright.companySiteLink', type: 'linkInvalid' });
    expect(
      validateSiteConfigPayload(
        JSON.stringify({
          copyright: { icpLink: `https://a.com/${'b'.repeat(500)}` },
        }),
      ),
    ).toEqual({ field: 'copyright.icpLink', max: 500, type: 'tooLong' });
  });

  it('resolves stored image values for display', () => {
    expect(resolveSiteAssetUrl('', '/api')).toBe('');
    expect(resolveSiteAssetUrl('https://cdn.example.com/a.png', '/api')).toBe(
      'https://cdn.example.com/a.png',
    );
    expect(resolveSiteAssetUrl('//cdn.example.com/a.png', '/api')).toBe(
      '//cdn.example.com/a.png',
    );
    expect(resolveSiteAssetUrl('/uploadfiles/site/a.png', '/api')).toBe(
      '/api/uploadfiles/site/a.png',
    );
    expect(resolveSiteAssetUrl('/uploadfiles/site/a.png', '/api/')).toBe(
      '/api/uploadfiles/site/a.png',
    );
    expect(resolveSiteAssetUrl('/uploadfiles/site/a.png', '')).toBe(
      '/uploadfiles/site/a.png',
    );
    expect(resolveSiteAssetUrl('site/202612/a.png', '/api')).toBe(
      '/api/uploadfiles/site/202612/a.png',
    );
    expect(
      resolveSiteAssetUrl('mldong/202612/a.png', 'https://api.example.com'),
    ).toBe('https://api.example.com/uploadfiles/mldong/202612/a.png');
    expect(resolveSiteAssetUrl('uploadfiles/site/a.png', '/api')).toBe(
      '/api/uploadfiles/site/a.png',
    );
    expect(resolveSiteAssetUrl('upload/202612/a.png', '/api')).toBe(
      '/api/upload/202612/a.png',
    );
    expect(resolveSiteAssetUrl('storage/202612/a.png', '/api')).toBe(
      '/api/storage/202612/a.png',
    );
    expect(resolveSiteAssetUrl('/upload/202612/a.png', '/api')).toBe(
      '/api/upload/202612/a.png',
    );
    expect(resolveSiteAssetUrl('site/202612/a.png', '')).toBe(
      '/uploadfiles/site/202612/a.png',
    );
  });
});
