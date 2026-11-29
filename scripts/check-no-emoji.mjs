// 检查仓库文本文件中是否出现 emoji。CI 在构建前运行，避免彩色图标混进源码、文档和测试。
// 只扫描 Git 跟踪的文本文件；测试里需要 emoji 时请写成 Unicode 转义（如 \u{1F602}）。
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u20E3]/u;
const TEXT_EXT = /\.(?:ts|js|mjs|cjs|json|md|markdown|yml|yaml|txt|html|css|scss|less|svg|xml|toml|ini)$/i;

function trackedFiles() {
  const out = execSync('git ls-files --cached --others --exclude-standard -z', { encoding: 'utf8' });
  return out.split('\0').filter(Boolean);
}

let bad = 0;
for (const file of trackedFiles()) {
  if (!TEXT_EXT.test(file)) continue;
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    continue;
  }
  if (text.includes('\0')) continue;
  const lines = text.split(/\r?\n/);
  lines.forEach((line, i) => {
    const m = line.match(EMOJI);
    if (!m) return;
    bad++;
    const col = (m.index || 0) + 1;
    console.error(`${file}:${i + 1}:${col}: 发现 emoji ${JSON.stringify(m[0])}`);
    console.error('  ' + line.trim().slice(0, 200));
  });
}

if (bad) {
  console.error(`\n共 ${bad} 处 emoji。请改用文字或内联 SVG；测试中的表情请写成 Unicode 转义。`);
  process.exit(1);
}
console.log('[no-emoji] 通过');
