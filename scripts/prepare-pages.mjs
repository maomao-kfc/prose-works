import { cpSync, existsSync, mkdirSync } from 'node:fs';

// Wrangler cleans old .wrangler/tmp files. The legacy repo tracks some of
// those files, so run Pages with its own working directory outside dist.
if (!existsSync('dist/index.html')) throw new Error('请先运行 npm run build');
const target = '.local/pages-preview';
mkdirSync(target, { recursive: true });
for (const dir of ['functions', 'lib']) {
  cpSync(dir, target + '/' + dir, { recursive: true });
}
