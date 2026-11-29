// 发布正文生成器：取 CHANGELOG.md 中指定版本的段落，拼上固定的「安装与更新」段。
// 产物同时用作 GitHub Release 正文与 release 分支的 README.md，避免两处文案漂移。
import { readFileSync, writeFileSync } from 'node:fs';

const version = process.argv[2];
const out = process.argv[3] || 'README.md';
const prevTag = process.argv[4] || '';
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error('用法：node scripts/release-notes.mjs x.y.z [输出路径] [上一个tag]');
  process.exit(1);
}

const lines = readFileSync('CHANGELOG.md', 'utf8').split(/\r?\n/);
const start = lines.findIndex((l) => l.startsWith(`## [${version}]`));
if (start < 0) {
  console.error(`CHANGELOG.md 里找不到版本段落：## [${version}]`);
  process.exit(1);
}
let end = lines.length;
for (let i = start + 1; i < lines.length; i++) {
  if (/^## \[/.test(lines[i])) {
    end = i;
    break;
  }
}
const section = lines.slice(start, end).join('\n').trim();
// GitHub 自动生成的 release notes 用 compare 链接；首次发布没有上一个 tag 时才退回 commits。
const repo = 'https://github.com/igugyj/biliHoyoFairy';
const fullChangelog = prevTag ? `${repo}/compare/${prevTag}...v${version}` : `${repo}/commits/v${version}`;
const footer = readFileSync('.github/release-template.md', 'utf8')
  .replace(/\{\{VERSION\}\}/g, version)
  .replace(/\{\{FULL_CHANGELOG_URL\}\}/g, fullChangelog)
  .trim();

writeFileSync(out, `${section}\n\n${footer}\n`);
console.log(`[release-notes] ${version} -> ${out}`);
