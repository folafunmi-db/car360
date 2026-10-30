#!/usr/bin/env python3
"""Manual font preparation; never imported by Next.js or an npm build hook.

Default is the subset that passed the recorded pixel gate.
Experimental switches produce review-only candidates, never publishable output.
"""
import argparse
import copy
import hashlib
import io
import json
import re
import unicodedata
import urllib.request
from pathlib import Path
from fontTools import subset, __version__ as fonttools_version
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[2]
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--cache', type=Path, default=Path('/tmp/car360-font-inputs'))
p.add_argument('--output', type=Path, default=ROOT / 'public/fonts')
p.add_argument('--publish', action='store_true')
p.add_argument('--experimental-prune-sans', action='store_true', help='Review-only: prune Sans glyphs; failed the full-page pixel gate')
p.add_argument('--experimental-ascii-core', action='store_true')
p.add_argument('--experimental-weight-range', default='100:1000')
a = p.parse_args()
experimental = a.experimental_prune_sans or a.experimental_ascii_core or a.experimental_weight_range != '100:1000'
if a.publish and experimental:
    p.error('Experimental candidates cannot be published. Review pixel diffs first.')
manifest = json.loads((ROOT / 'scripts/fonts/sources.json').read_text())
a.cache.mkdir(parents=True, exist_ok=True)
a.output.mkdir(parents=True, exist_ok=True)
sha = lambda data: hashlib.sha256(data).hexdigest()
for source in manifest['sources']:
    target = a.cache / source['file']
    if not target.exists():
        with urllib.request.urlopen(source['url'], timeout=60) as response:
            target.write_bytes(response.read())
    if sha(target.read_bytes()) != source['sha256']:
        raise ValueError('Pinned source hash mismatch: ' + source['file'])

def load(name):
    return TTFont(a.cache / name, recalcTimestamp=False)

def metadata(font):
    return {
        'glyphs': len(font.getGlyphOrder()), 'characters': len(font.getBestCmap()),
        'axes': [{'tag': x.axisTag, 'min': x.minValue, 'default': x.defaultValue, 'max': x.maxValue}
                 for x in font['fvar'].axes] if 'fvar' in font else [],
        'features': {tag: sorted({x.FeatureTag for x in font[tag].table.FeatureList.FeatureRecord})
                     if tag in font and font[tag].table.FeatureList else [] for tag in ['GSUB', 'GPOS']},
        'hintTables': [tag for tag in ['fpgm','prep','cvt ','gasp','hdmx','VDMX','LTSH'] if tag in font],
        'instructionBytes': sum(len(getattr(getattr(font['glyf'][g], 'program', None), 'bytecode', []))
                                for g in font.getGlyphOrder()) if 'glyf' in font else 0,
    }

def ranges(points):
    groups = []
    for cp in sorted(points):
        if groups and cp == groups[-1][1] + 1:
            groups[-1][1] = cp
        else:
            groups.append([cp, cp])
    return ','.join(f'U+{lo:04X}' + (f'-{hi:04X}' if hi != lo else '') for lo, hi in groups)

blocks = re.findall(r'@font-face\s*\{[^}]+\}', manifest['baselineCss'])
original_ranges = {}
effective = {}
for block in blocks:
    filename = re.search(r'url\(([^)]+)', block)[1].rsplit('/', 1)[-1]
    value = re.search(r'unicode-range:\s*([^;]+)', block)[1]
    original_ranges[filename] = value
    points = set()
    for part in value.split(','):
        ends = part.strip()[2:].split('-')
        points.update(range(int(ends[0], 16), int(ends[-1], 16) + 1))
    effective[filename] = points & set(load(filename).getBestCmap())

corpus, scanned = '', []
for directory in ['app', 'components', 'lib']:
    for path in sorted((ROOT / directory).rglob('*')):
        if path.suffix in ['.tsx','.ts','.mjs','.css','.json'] and path.name not in ['font-faces.css','font-assets.json']:
            corpus += path.read_text()
            scanned.append(str(path.relative_to(ROOT)))
characters = set(corpus + corpus.upper() + corpus.lower() + unicodedata.normalize('NFD', corpus))
core = set(range(0x20, 0x7f)) | {0xa0,0xa9,0xb0,0xb7,0xad,0x2010,0x2011,0x2012,0x2013,0x2014,0x2018,0x2019,0x201a,0x201b,0x201c,0x201d,0x201e,0x2022,0x2026,0x202f}
keep = {ord(c) for c in characters} | set(range(0x180)) | core
keep |= {ord(c) for cp in list(keep) for c in unicodedata.normalize('NFD', chr(cp))}
outputs = []
faces = {}
for key, latin_bytes, extended_bytes, full_source in [
    ('sans',36980,18192,None), ('mono-400',10052,8860,'ibm-regular.ttf'), ('mono-500',10060,8848,'ibm-medium.ttf')]:
    latin_record = next(x for x in manifest['baseline'] if x['bytes'] == latin_bytes)
    ext_record = next(x for x in manifest['baseline'] if x['bytes'] == extended_bytes)
    latin = load(latin_record['file'])
    extra = load(full_source or ext_record['file'])
    family = 'DM Sans' if key == 'sans' else 'IBM Plex Mono'
    allowed = set().union(*(effective[x['file']] for x in manifest['baseline'] if x['family'].startswith(family)))
    wanted = keep & allowed & (set(latin.getBestCmap()) | set(extra.getBestCmap()))
    core_points = effective[latin_record['file']] if not a.experimental_ascii_core else core
    for section, points in [('core',wanted & core_points), ('extended',wanted - core_points)]:
        source = latin if section == 'core' else extra
        out = copy.deepcopy(source)
        if key == 'sans' and a.experimental_weight_range != '100:1000':
            out = instantiateVariableFont(out, {'wght': tuple(map(float, a.experimental_weight_range.split(':')))}, inplace=True)
            intermediate = io.BytesIO()
            out.save(intermediate)
            out = TTFont(io.BytesIO(intermediate.getvalue()), recalcTimestamp=False)
        options = subset.Options()
        options.glyph_names = True  # Removing these changed small-text pixels in CoreText.
        options.notdef_outline = True
        options.recommended_glyphs = True
        options.hinting = False
        options.drop_tables += ['gasp']
        options.layout_features = ['ccmp','locl','rlig','rvrn','liga','clig','calt','kern','mark','mkmk','tnum']
        options.name_IDs = ['*'] if key == 'sans' else [0,1,2,3,4,5,6,13,14,16,17,25]
        options.name_languages = ['*']
        options.name_legacy = True
        options.recalc_timestamp = False
        processor = subset.Subsetter(options=options)
        if key == 'sans' and not a.experimental_prune_sans and not a.experimental_ascii_core:
            # Unencoded glyphs also influence CoreText's accent composition.
            # Retain all source glyphs/cmap; removing them failed the exact pixel gate.
            options.retain_gids = True
            processor.populate(glyphs=out.getGlyphOrder())
        else:
            if section == 'core':
                points |= set(latin.getBestCmap()) - effective[latin_record['file']]
            processor.populate(unicodes=points)
        processor.subset(out)
        if key != 'sans':
            style = 'Medium' if key == 'mono-500' else 'Regular'
            ps = 'Car360Mono-' + key
            for record in list(out['name'].names):
                names = {1:'Car360 Mono',2:style,3:ps+'-subset-1',4:'Car360 Mono '+style,6:ps,16:'Car360 Mono',17:style,21:'Car360 Mono',22:style,25:ps}
                if record.nameID in names:
                    out['name'].setName(names[record.nameID],record.nameID,record.platformID,record.platEncID,record.langID)
        out['head'].flags = source['head'].flags
        out.recalcBBoxes = False
        out.flavor = 'woff2'
        buffer = io.BytesIO()
        out.save(buffer)
        data = buffer.getvalue()
        result = TTFont(io.BytesIO(data))
        if metadata(result)['hintTables'] or metadata(result)['instructionBytes']:
            raise ValueError('Hinting survived')
        if key != 'sans' and any('Plex' in r.toUnicode() for r in result['name'].names if r.nameID in [1,3,4,6,16,21,25]):
            raise ValueError('Reserved Font Name survived')
        filename = f'car360-{key}-{section}-{sha(data)[:12]}.woff2'
        (a.output / filename).write_bytes(data)
        # Compatibility default preserves original cascade ranges, including holes.
        # --experimental-ascii-core uses exact cmaps for the requested smaller split.
        declared = ranges(result.getBestCmap()) if a.experimental_ascii_core else original_ranges[(latin_record if section == 'core' else ext_record)['file']]
        record = {'font':key,'section':section,'file':filename,'url':'/fonts/'+filename,'bytes':len(data),'sha256':sha(data),'unicodeRange':declared,'actualUnicodeRange':ranges(result.getBestCmap()),**metadata(result)}
        outputs.append(record)
        faces[(key,section)] = record

# Keep the original weight descriptors and face order; avoid generated fallback faces.
css = ['/* Generated manually by scripts/fonts/optimize.py. See docs/font-optimization.md. */']
for block in blocks:
    filename = re.search(r'url\(([^)]+)', block)[1].rsplit('/',1)[-1]
    source = next(x for x in manifest['baseline'] if x['file'] == filename)
    weight = re.search(r'font-weight:\s*(\d+)',block)[1]
    if source['family'].startswith('DM Sans'):
        key, section = 'sans', 'core' if source['bytes'] == 36980 else 'extended'
    else:
        if source['bytes'] not in [10052,10060,8860,8848]:
            continue
        key, section = 'mono-'+weight, 'core' if source['bytes'] in [10052,10060] else 'extended'
    record = faces[(key,section)]
    block = re.sub(r'url\([^)]+\)', "url('"+record['url']+"')",block)
    block = re.sub(r'unicode-range:[^;]+','unicode-range:'+record['unicodeRange'],block)
    css.append(block)
css_text = '\n'.join(css)+'\n'
(a.output / 'font-faces.css').write_text(css_text)
report = {'fonttools':fonttools_version,'experimental':experimental,'sourceRevision':manifest['googleFontsRevision'],'scannedFiles':scanned,'usedCodepoints':sorted({ord(c) for c in characters}),'baseline':manifest['baseline'],'outputs':outputs}
(a.output / 'metrics.json').write_text(json.dumps(report,indent=2)+'\n')
for source,target in [('dm-sans-OFL.txt','DM-Sans-OFL.txt'),('ibm-plex-mono-OFL.txt','Car360-Mono-OFL.txt')]:
    (a.output / target).write_bytes((a.cache/source).read_bytes())
if a.publish:
    if a.output.resolve() != (ROOT/'public/fonts').resolve():
        p.error('--publish output must be public/fonts')
    (ROOT/'app/font-faces.css').write_text(css_text)
    preloads = [r['url'] for r in outputs if r['section']=='core' and r['font']!='mono-500']
    (ROOT/'lib/font-assets.json').write_text(json.dumps({'preloads':preloads},indent=2)+'\n')
    (ROOT/'docs/benchmarks').mkdir(exist_ok=True)
    (ROOT/'docs/benchmarks/font-metrics.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps([{k:r[k] for k in ['font','section','bytes','glyphs','characters','axes']} for r in outputs],indent=2))
