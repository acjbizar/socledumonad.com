import { copyFile } from 'node:fs/promises';
import { build } from 'esbuild';

await build({
    entryPoints: ['tools/three-renderer.mjs'],
    outfile: 'www/vendor/three-renderer.mjs',
    bundle: true,
    minify: true,
    format: 'esm',
    legalComments: 'eof',
});
await copyFile('node_modules/three/LICENSE', 'www/vendor/three-LICENSE.txt');
