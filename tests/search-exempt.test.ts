// 搜索页豁免在 DOM 层也要生效：API 评估是异步的，开关切到「豁免」后不能再把卡片隐掉或记账。
// 这里只测豁免分支——该分支在碰 DOM 之前就返回，所以不需要浏览器环境。
import { afterEach, describe, expect, it } from 'vitest';
import { CONFIG, DEFAULT_CONFIG } from '../src/config';
import { blockVideo, scanAll } from '../src/dom';

const originalHost = location.host;

afterEach(() => {
  location.host = originalHost;
  Object.assign(CONFIG, structuredClone(DEFAULT_CONFIG));
});

describe('搜索页豁免：DOM 层', () => {
  it('豁免开启时 blockVideo 与 scanAll 都不碰卡片', () => {
    Object.assign(CONFIG, structuredClone(DEFAULT_CONFIG));
    CONFIG.skipSearchPage = true;
    location.host = 'search.bilibili.com';

    const card = {
      setAttribute: () => {
        throw new Error('豁免时不应标记卡片');
      },
    } as any;

    expect(() => blockVideo(card, '关键词:原神', { title: '原神' } as any)).not.toThrow();
    expect(() => scanAll()).not.toThrow();
  });
});
