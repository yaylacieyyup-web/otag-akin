import { build } from '../kaynak/akin/node_modules/esbuild/lib/main.js'; const k = new URL('.', import.meta.url).pathname;
await build({ entryPoints: [k + 'src/index.js'], bundle: true, platform: 'node', format: 'cjs', target: 'node22', external: ['firebase-admin', 'firebase-admin/*', 'firebase-functions', 'firebase-functions/*'], outfile: k + 'islev/index.js', logLevel: 'warning' });
