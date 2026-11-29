// 旧版配置兼容：旧存档/导出文件必须仍能导入，且不因移除右键菜单而丢规则。
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_CONFIG,
  NON_PORTABLE,
  migrateConfig,
  sanitizeConfigInput,
  mergeImport,
  countRules,
} from '../src/config';
import { SCHEMA_VERSION, STORE_KEY, STATS_KEY, SUB_STORE_KEY } from '../src/constants';

import old from './fixtures/config-v0.0.8.json';

describe('0.0.8 配置兼容', () => {
  it('存储键不变，避免旧用户规则被孤立', () => {
    expect(STORE_KEY).toBe('bfb_config_v2');
    expect(STATS_KEY).toBe('bfb_stats_v1');
    expect(SUB_STORE_KEY).toBe('bfb_subs_v1');
  });

  it('旧导出文件经迁移与清洗后保留规则和开关', () => {
    const incoming = sanitizeConfigInput(migrateConfig(old.config));
    expect(incoming.schemaVersion).toBe(SCHEMA_VERSION);
    expect(incoming.block.keywords).toEqual(['原神', '/震惊.*竟然/']);
    expect(incoming.block.uids).toEqual(['123456']);
    expect(incoming.block.dualTags).toEqual(['原神+鸣潮']);
    expect(incoming.allow.uids).toEqual(['654321']);
    expect(incoming.comment.hideBot).toBe(true);
    expect(incoming.hideAd).toBe(true);
    expect(incoming.apiFilters).toBe(true);
    // 已移除的功能不应再出现在导入结果里
    expect(incoming.rightClickBlock).toBeUndefined();
    // 新增的搜索页豁免：旧文件没有这个键，由默认值补齐为开启
    expect(DEFAULT_CONFIG.skipSearchPage).toBe(true);
    expect(incoming.skipSearchPage).toBeUndefined();
  });

  it('导入时剔除不可移植键，但规则取并集', () => {
    const incoming = sanitizeConfigInput(migrateConfig(old.config));
    NON_PORTABLE.forEach((k) => delete incoming[k]);
    const draft = structuredClone(DEFAULT_CONFIG);
    mergeImport(draft, incoming);
    expect(draft.block.keywords).toContain('原神');
    expect(draft.block.upNames).toContain('营销号');
    expect(draft.subscriptions).toEqual([]);
    expect(draft.uidNames).toEqual({});
    expect(draft.blockedCount).toBe(0);
    expect(draft.skipSearchPage).toBe(true);
    expect(countRules(draft)).toBeGreaterThan(0);
  });

  it('旧存档直接读取时不会抛错，新增字段由默认值补齐', () => {
    // migrateConfig 是纯函数；这里只锁住旧结构不会被判成损坏。
    const migrated = migrateConfig(structuredClone(old.config));
    expect(migrated.schemaVersion).toBe(SCHEMA_VERSION);
    expect(migrated.block.keywords).toEqual(['原神', '/震惊.*竟然/']);
  });
});
