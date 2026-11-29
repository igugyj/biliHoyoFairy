// 发布 PR 里同步版本号：node scripts/version.mjs 0.2.0
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const next = process.argv[2];
if (!next || !/^\d+\.\d+\.\d+$/.test(next)) {
  console.error('用法：npm run version -- 0.2.0');
  process.exit(1);
}

const metaPath = 'src/meta.js';
const meta = readFileSync(metaPath, 'utf8');
if (!/^export const version = '\d+\.\d+\.\d+';$/m.test(meta)) {
  console.error('src/meta.js 缺少合法的 version 行');
  process.exit(1);
}
writeFileSync(metaPath, meta.replace(/^export const version = '\d+\.\d+\.\d+';$/m, `export const version = '${next}';`));

const pkgPath = 'package.json';
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
pkg.version = next;
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');

// 锁文件的根版本也要跟着走，否则发布 PR 跑 npm ci 时会留下不一致的锁。
const lockPath = 'package-lock.json';
if (existsSync(lockPath)) {
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'));
  lock.version = next;
  if (lock.packages && lock.packages['']) lock.packages[''].version = next;
  writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');
}

console.log(`[version] -> ${next}（记得补 CHANGELOG.md，并提交发布 PR）`);
