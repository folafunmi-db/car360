"""Build lib/part-labels/<id>.json from review groups and names, then regenerate lib/part-labels/index.mjs.

Inputs (artifacts/part-labels/<id>/, git-ignored):
  groups.json  from cluster.py (S### seeded groups, C### clusters)
  names.txt    one row per group key: KEY|label|category|source|confidence|description
               A seeded group without a row keeps its existing label, description, source and evidence.
               Rows sharing a label become one component. A trailing ' ~bank' on a label splits the
               group's islands by Z sign into '· bank 1' (+Z) and '· bank 2' (-Z).
Components already marked reviewed in an existing labels file are kept untouched.
Usage: python3 scripts/part-labels/build_labels.py <id> [<id> ...]   (or --index to only rewrite index.mjs)
"""
import json, re, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
LIB = ROOT / 'lib' / 'part-labels'
SCHEMA = '../../docs/part-labelling/labels.schema.json'
slug = lambda s: re.sub(r'-+', '-', re.sub(r'[^a-z0-9]+', '-', s.lower())).strip('-')

def build(asset):
    R = ROOT / 'artifacts' / 'part-labels' / asset
    inv = json.loads((ROOT / f'public/models/{asset}/inventory.json').read_text())
    part = {p['id']: p for p in inv['parts']}
    groups = {g['key']: g for g in json.loads((R / 'groups.json').read_text())}
    rows = {}
    names = R / 'names.txt'
    if names.exists():
        for line in names.read_text().splitlines():
            if not re.match(r'^[SC]\d', line): continue
            k, *rest = line.rstrip('\n').split('|')
            if k not in groups: raise SystemExit(f'{asset}: names.txt key {k} is not in groups.json')
            if len(rest) < 5: raise SystemExit(f'{asset}: row {k} needs label|category|source|confidence|description')
            rows[k] = rest[:4] + ['|'.join(rest[4:])]
    missing = [k for k, g in groups.items() if k not in rows and g['kind'] != 'seed']
    if missing: raise SystemExit(f'{asset}: {len(missing)} groups not named yet, e.g. {missing[:8]}')

    comps, problems = {}, []
    def add(label, cat, src, conf, desc, ev, ids, reviewed=False):
        other = comps.get(label)
        if other and (other['category'], other['source']) != (cat, src):
            label = f'{label} ({cat.replace("-", " ")})'
        c = comps.setdefault(label, {'label': label, 'category': cat, 'source': src, 'conf': [], 'ids': [], 'description': desc, 'evidence': ev, 'reviewed': reviewed})
        c['ids'] += ids; c['conf'].append(float(conf))
        if len(desc) > len(c['description']): c['description'] = desc  # keep the fullest wording
    for k, g in groups.items():
        if k in rows:
            label, cat, src, conf, desc = (x.strip() for x in rows[k])
            ev = 'visual interpretation'
        else:  # seeded group kept as the app already shows it
            label, cat, src, conf, desc = g['label'], g.get('category'), g.get('source'), g.get('confidence') or 0.6, g.get('description') or ''
            ev = g.get('evidence') if g.get('evidence') in ('human verified', 'source mesh name', 'source package') else 'visual interpretation'
            if not cat: problems.append(f'{k} "{label}" needs a category'); continue
        if label.endswith(' ~bank'):
            base = label[:-6]
            for bank, sel in ((1, [i for i in g['ids'] if part[i]['center'][2] >= 0]), (2, [i for i in g['ids'] if part[i]['center'][2] < 0])):
                if sel: add(f'{base} · bank {bank}', cat, src, conf, desc, ev, sel)
        else:
            add(label, cat, src, conf, desc, ev, g['ids'], bool(g.get('reviewed')))
    if problems: raise SystemExit(f'{asset}: ' + '; '.join(problems[:10]))

    out_file = LIB / f'{asset}.json'
    old = json.loads(out_file.read_text()) if out_file.exists() else {'components': []}
    kept = {c['label']: c for c in old['components'] if c.get('reviewed')}
    out, taken = [], set()
    for label, c in comps.items():
        if label in kept and sorted(kept[label]['ids']) == sorted(c['ids']):
            out.append(kept[label]); taken.add(kept[label]['id']); continue
        cid, n = slug(label) or 'component', 2
        while cid in taken: cid = f'{slug(label)}-{n}'; n += 1
        taken.add(cid)
        out.append({'id': cid, 'label': label, 'category': c['category'], 'description': c['description'], 'source': c['source'],
                    'evidence': c['evidence'], 'reviewed': c['reviewed'] and c['evidence'] == 'human verified',
                    'confidence': round(sum(c['conf']) / len(c['conf']), 2), 'ids': sorted(c['ids'])})
    out.sort(key=lambda c: (c['category'], c['label'].lower(), c['label'], c['id']))
    data = {'$schema': SCHEMA, 'assetId': asset, 'inventoryRevision': inv['revision'], 'partCount': len(inv['parts']), 'components': out}
    out_file.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')
    covered = sum(len(c['ids']) for c in out)
    unid = sum(len(c['ids']) for c in out if c['category'] == 'unidentified')
    print(f'{asset}: {len(out)} components; {covered}/{len(inv["parts"])} ids; {unid} unidentified')

def index():
    ids = sorted(p.stem for p in LIB.glob('*.json'))
    body = ''.join(f" '{i}':()=>import('./{i}.json',{{with:{{type:'json'}}}}),\n" for i in ids)
    (LIB / 'index.mjs').write_text("// Generated by scripts/part-labels/build_labels.py — one lazy loader per labelled model.\nexport const partLabelLoaders={\n" + body + "};\n")
    print('index.mjs:', len(ids), 'models')

if __name__ == '__main__':
    import os
    for a in sys.argv[1:]:
        if a != '--index': build(a)
    if not os.environ.get('NO_INDEX'): index()  # parallel labellers skip this; it is regenerated once at the end
