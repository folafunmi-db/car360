#!/usr/bin/env python3
"""Manual verification of committed font binaries and generated CSS."""
import hashlib
import json
import re
from pathlib import Path
from fontTools.ttLib import TTFont
ROOT = Path(__file__).resolve().parents[2]
m = json.loads((ROOT/'docs/benchmarks/font-metrics.json').read_text())
assert not m['experimental']
assert len(m['outputs']) == 6
for r in m['outputs']:
    path = ROOT/'public/fonts'/r['file']
    data = path.read_bytes()
    assert len(data) == r['bytes'] and hashlib.sha256(data).hexdigest() == r['sha256']
    f = TTFont(path)
    assert len(f.getGlyphOrder()) == r['glyphs']
    assert len(f.getBestCmap()) == r['characters']
    assert not any(t in f for t in ['gasp','fpgm','prep','cvt ','hdmx','VDMX','LTSH'])
    if 'glyf' in f:
        assert not any(len(getattr(getattr(f['glyf'][g],'program',None),'bytecode',[])) for g in f.getGlyphOrder())
    if r['font'].startswith('mono'):
        assert not any('Plex' in n.toUnicode() for n in f['name'].names if n.nameID in [1,3,4,6,16,21,25])
    if 'fvar' in f:
        assert [(a.axisTag,a.minValue,a.defaultValue,a.maxValue)for a in f['fvar'].axes] == [('wght',100,400,1000)]
css = (ROOT/'app/font-faces.css').read_text()
assert set(re.findall('font-display:\\s*([^;]+)',css)) == {'swap'}
assert set(re.findall("font-family:\\s*'([^']+)'",css)) == {'DM Sans','IBM Plex Mono'}
assert css == (ROOT/'public/fonts/font-faces.css').read_text()
assert 'fonts.googleapis.com' not in (ROOT/'app/globals.css').read_text()
preloads = json.loads((ROOT/'lib/font-assets.json').read_text())['preloads']
assert len(preloads) == 2 and all('-core-' in u for u in preloads)
assert not any('fonts/optimize' in v for v in json.loads((ROOT/'package.json').read_text())['scripts'].values())
print('PASS: 6 pinned binaries; names, axes, features, hinting, preload scope and no build-time processing verified.')
