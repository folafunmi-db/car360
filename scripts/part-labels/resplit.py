"""Reopen components that lump differently shaped pieces under one label (typically a whole
source mesh named as one part, e.g. "Carburetor" over 68 pieces) so they can be named piece by piece.

A component is reopened when it has >= MIN pieces, covers at least half of the model's pieces, and
holds more than two distinct shapes (materials + face count + sorted size). Families of identical
pieces (bolts, chain links, wires) and ordinary multi-piece components stay.
Kept components become seeds; reopened pieces become unlabelled with a hint ("in: <old label>").
Writes seed.json (then run cluster.py and render.py) and moves names.txt to names.prev.txt.
Usage: python3 scripts/part-labels/resplit.py [--list] <id> [...]
"""
import json, sys, collections
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
MIN = 4

def shape(i):
    return (tuple(i['materials']), round(i['faces'] / max(i['faces'] * .02, 1)), tuple(sorted(round(s * 500) for s in i['size'])))

def plan(asset):
    labels = json.loads((ROOT / f'lib/part-labels/{asset}.json').read_text())
    isl = {i['id']: i for i in json.loads((ROOT / f'artifacts/part-labels/{asset}/islands.json').read_text())['islands']}
    reopen = []
    for c in labels['components']:
        if c.get('reviewed') or len(c['ids']) < MIN: continue
        distinct = len({shape(isl[i]) for i in c['ids']})
        if len(c['ids']) >= len(isl) / 2 and distinct > 2: reopen.append(c)
    return labels, reopen

def apply(asset):
    labels, reopen = plan(asset)
    if not reopen: return 0
    R = ROOT / f'artifacts/part-labels/{asset}'
    gone = {c['id'] for c in reopen}
    seed = json.loads((R / 'seed.json').read_text())
    seed['groups'] = [{'ids': c['ids'], 'title': c['label'], 'label': c['label'], 'category': c['category'], 'description': c['description'],
                       'source': c['source'], 'evidence': c['evidence'], 'reviewed': c.get('reviewed', False), 'confidence': c.get('confidence')}
                      for c in labels['components'] if c['id'] not in gone]
    seed['unlabelled'] = [i for c in reopen for i in c['ids']]
    seed['hints'] = {i: c['label'] for c in reopen for i in c['ids']}
    seed['fromLabels'] = True
    (R / 'seed.json').write_text(json.dumps(seed, indent=1) + '\n')
    if (R / 'names.txt').exists(): (R / 'names.txt').rename(R / 'names.prev.txt')
    return len(reopen)

if __name__ == '__main__':
    args = sys.argv[1:]; listing = '--list' in args
    for a in [x for x in args if x != '--list']:
        labels, reopen = plan(a)
        if not reopen: continue
        print(a, ':', '; '.join(f"{c['label']} ({len(c['ids'])})" for c in reopen))
        if not listing: apply(a)
