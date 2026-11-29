// 用 esbuild 把 src/ 多模块打包成单个用户脚本，产物写到 dist/main.js。
// 仓库不提交构建产物；发布由 .github/workflows/release.yml 在 tag 上完成。
import esbuild from 'esbuild';
import { banner } from '../src/meta.js';

const watch = process.argv.includes('--watch');
const outfile = 'dist/main.js';

/** @type {import('esbuild').BuildOptions} */
const options = {
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'iife',
  outfile,
  banner: { js: banner },
  target: ['chrome105', 'firefox100', 'edge105'],
  charset: 'utf8',
  legalComments: 'none',
  logLevel: 'info',
};

if (watch) {
  const ctx = await esbuild.context(options);
  await ctx.watch();
  console.log('[build] watching src/ ...');
} else {
  await esbuild.build(options);
  console.log('[build] -> ' + outfile);
}
