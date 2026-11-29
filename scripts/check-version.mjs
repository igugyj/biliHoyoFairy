// 校验版本号单一来源：src/meta.js、package.json、package-lock.json，以及（在 tag 构建时）Git tag。
import { existsSync, readFileSync } from 'node:fs';

const meta = readFileSync('src/meta.js', 'utf8');
const m = meta.match(/^export const version = '(\d+\.\d+\.\d+)';$/m);
if (!m) {
  console.error('src/meta.js 缺少合法的 `export const version = \'x.y.z\';` 行');
  process.exit(1);
}
const metaVersion = m[1];
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const tag = process.env.GITHUB_REF_NAME || '';
const tagVersion = tag.startsWith('v') ? tag.slice(1) : '';

if (pkg.version !== metaVersion) {
  console.error(`版本不一致：src/meta.js=${metaVersion}，package.json=${pkg.version}`);
  process.exit(1);
}

if (existsSync('package-lock.json')) {
  const lock = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  const lockVersion = (lock.packages && lock.packages[''] && lock.packages[''].version) || lock.version;
  if (lockVersion !== metaVersion) {
    console.error(`版本不一致：src/meta.js=${metaVersion}，package-lock.json=${lockVersion}`);
    process.exit(1);
  }
}

if (tagVersion && tagVersion !== metaVersion) {
  console.error(`tag 与源码版本不一致：tag=${tag}，src/meta.js=${metaVersion}`);
  process.exit(1);
}
console.log(`[version] ${metaVersion}${tagVersion ? `（tag ${tag}）` : ''}`);
