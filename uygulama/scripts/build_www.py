#!/usr/bin/env python3
"""docs/ içindeki oyundan www/'yi üretir (npm run www). www/ depoda tutulmaz, elle düzenlenmez."""
import os, re, shutil, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D, W = os.path.join(R, '..', 'docs'), os.path.join(R, 'www')
shutil.rmtree(W, ignore_errors=True)
shutil.copytree(D, W, ignore=shutil.ignore_patterns('.nojekyll', 'manifest.webmanifest', 'ikon-*', 'gizlilik.html'))
subprocess.run([os.path.join(R, 'node_modules', '.bin', 'esbuild'), os.path.join(R, 'src', 'native.js'), '--bundle', '--minify', '--format=iife',
                '--target=safari16.4', '--charset=utf8', '--log-level=warning', '--outfile=' + os.path.join(W, 'native.js')], check=True)
p = os.path.join(W, 'index.html')
s = open(p, encoding='utf-8').read()
s, n = re.subn(r'<link rel="manifest"[^\n]*\n', '', s)
assert n == 1, 'site bağlantıları bulunamadı'
s, n = re.subn(r'(<script[^>]*src="akin\.js"[^>]*></script>)', r'<script src="native.js"></script>\n\1', s)
assert n == 1, 'oyun betiği bulunamadı'
open(p, 'w', encoding='utf-8').write(s)
print('www hazır · %.1f MB' % (sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(W) for f in fs) / 1e6))
