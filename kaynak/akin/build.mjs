import { build } from './node_modules/esbuild/lib/main.js'; import path from 'path'; import fs from 'fs';
const kok = path.dirname(new URL(import.meta.url).pathname), otag = path.join(kok, '../otag'), dunya = path.join(kok, 'src/dunya.js');
const VAR = ['alp', 'asker', 'anim', 'kirat', 'koylu', 'koylu2', 'kadin', 'koyun', 'at', 'kopek'].map((a) => a + '.glb').concat(['yapi.bin', 'gok.hdr', 'zemin_ay.webp', 'cim.jpg', 'cim2.jpg', 'cim_n.jpg', 'toprak.jpg', 'saman.jpg', 'halka.jpg', 'dag.jpg', 'tasy.jpg', 'tasy_n.jpg', 'kaya_n.jpg', 'magara.jpg', 'magara_n.jpg', 'tuf.jpg', 'tuf_n.jpg', 'ahsap.jpg', 'ahsap_n.jpg', 'kece.jpg', 'kece_n.jpg', 'bahsapd.webp', 'bahsapd_n.webp'],
  ['btas', 'bsiva', 'bahsap', 'bkir'].flatMap((k) => [k + '.webp', k + '_n.webp']), ['cam', 'mese', 'hus'].map((k) => `kab_${k}.jpg`), ['pine', 'oak', 'aspen', 'ash'].map((k) => `yp_${k}.webp`),
  ['sc-700-latin', 'sc-700-latin-ext', 'sans-500-latin', 'sans-500-latin-ext', 'sans-700-latin', 'sans-700-latin-ext'].map((k) => k + '.woff2'),
  ['oba', 'cayir', 'ates', 'nal', 'kilic', 'kalkan', 'boru', 'kisne', 'balta', 'koyun', 'ok', 'nara', 'cekic', 'hit', 'good', 'coin', 'flag', 'win', 'lose', 'tick', 'savas', 'adim', 'savur', 'kurt', 'su'].map((k) => k + '.mp3'));
await build({ entryPoints: [path.join(kok, 'src/main.js')], bundle: true, minify: true, target: 'es2022', outfile: path.join(kok, 'site/akin.js'), nodePaths: [path.join(kok, 'node_modules')], loader: { '.json': 'json' }, logLevel: 'warning', external: ['./ag.js'],
  plugins: [{ name: 'dunya', setup(b) {
    b.onResolve({ filter: /world\.js\?asil$/ }, () => ({ path: path.join(otag, 'src/world.js') }));
    b.onResolve({ filter: /world\.js$/ }, () => ({ path: dunya }));
  } }] });
await build({ entryPoints: [path.join(kok, 'src/ag.js')], bundle: true, minify: true, format: 'esm', target: 'es2022', outfile: path.join(kok, 'site/ag.js'), nodePaths: [process.env.FB || path.join(kok, 'node_modules')], logLevel: 'warning' });
fs.mkdirSync(path.join(kok, 'site/assets'), { recursive: true });
for (const f of VAR) if (fs.existsSync(path.join(otag, 'assets', f))) fs.copyFileSync(path.join(otag, 'assets', f), path.join(kok, 'site/assets', f));
for (const f of fs.existsSync(path.join(kok, 'assets')) ? fs.readdirSync(path.join(kok, 'assets')) : []) fs.copyFileSync(path.join(kok, 'assets', f), path.join(kok, 'site/assets', f));
fs.copyFileSync(path.join(kok, 'index.html'), path.join(kok, 'site/index.html'));
