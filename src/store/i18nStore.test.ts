import { describe, expect, it } from 'vitest';
import useI18nStore, { translate } from './i18nStore';

describe('i18nStore', () => {
  it('可切换语言并用 translate 读取', () => {
    useI18nStore.getState().setLocale('zh');
    expect(translate('app.footer')).toMatch(/安静/);
    useI18nStore.getState().setLocale('en');
    expect(translate('app.footer')).toMatch(/quiet/);
  });

  it('插值占位符被替换', () => {
    useI18nStore.getState().setLocale('zh');
    expect(translate('batch.selected', { n: 3 })).toContain('3');
  });

  it('未知 key 返回 key 本身作为降级', () => {
    expect(translate('missing.key.does.not.exist')).toBe('missing.key.does.not.exist');
  });

  it('setLocale 会同步 document.documentElement.lang', () => {
    useI18nStore.getState().setLocale('zh');
    expect(document.documentElement.lang).toBe('zh-CN');
    useI18nStore.getState().setLocale('en');
    expect(document.documentElement.lang).toBe('en');
  });
});
