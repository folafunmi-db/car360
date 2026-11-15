"""Propose review groups for one model: seeded groups first, then clusters of unlabelled islands.
- family: >=2 islands with the same materials, face count (+-1%) and sorted size (+-1 mm)
- fragment: a small (<30 mm, or <4% of the model) non-family island joins its strongest same-material contact
Writes artifacts/part-labels/<id>/groups.json as [{key,title,kind,ids,...}] for render.py and naming.
Usage: python3 scripts/part-labels/cluster.py <assetId>
"""
import json, sys, collections
from pathlib import Path
R = Path(__file__).resolve().parents[2] / 'artifacts' / 'part-labels' / sys.argv[1]
m = json.loads((R / 'islands.json').read_text()); seed = json.loads((R / 'seed.json').read_text())
I = {i['id']: i for i in m['islands']}
model = max(h - l for h, l in zip(m['bounds'][1], m['bounds'][0]))
todo = [I[x] for x in seed['unlabelled']]; todo_ids = {i['id'] for i in todo}
parent = {i['id']: i['id'] for i in todo}
def find(x):
    while parent[x] != x: parent[x] = parent[parent[x]]; x = parent[x]
    return x
def union(a, b): parent[find(a)] = find(b)
sig = collections.defaultdict(list)
for i in todo:
    sig[(tuple(i['materials']), round(i['faces'] / max(i['faces'] * .01, 1)), tuple(sorted(round(s * 1000) for s in i['size'])))].append(i['id'])
family = set()
for ids in sig.values():
    if len(ids) >= 2:
        family.update(ids)
        for x in ids[1:]: union(x, ids[0])
small = min(.03, model * .04)
for i in todo:
    if i['id'] in family or max(i['size']) >= small: continue
    cand = [n for n in i['neighbours'] if n['id'] in todo_ids and I[n['id']]['materials'] == i['materials']]
    if cand: union(i['id'], max(cand, key=lambda n: n['contact'])['id'])
clusters = collections.defaultdict(list)
for i in todo: clusters[find(i['id'])].append(i['id'])
def box(ids):
    lo = [min(I[x]['bounds'][0][k] for x in ids) for k in range(3)]; hi = [max(I[x]['bounds'][1][k] for x in ids) for k in range(3)]
    return max(h - l for h, l in zip(hi, lo)), [round((h + l) / 2 * 1000) for h, l in zip(hi, lo)]
out = []
for n, g in enumerate(seed['groups'], 1):
    out.append({**g, 'key': f'S{n:03}', 'kind': 'seed', 'title': f"existing: {g['label']}"})
rest = []
for ids in clusters.values():
    span, c = box(ids); fam = len(ids) > 1 and all(x in family for x in ids)
    rest.append({'ids': sorted(ids), 'kind': 'family' if fam else 'part', 'span': span, 'center': c})
rest.sort(key=lambda g: (g['kind'] == 'family', -round(g['span'], 2), g['center']))
for n, g in enumerate(rest, 1):
    g['key'] = f'C{n:03}'; g['title'] = f"{g['kind']} at x{g['center'][0]:+} y{g['center'][1]:+} z{g['center'][2]:+}mm"
    hint = collections.Counter(seed.get('hints', {}).get(x) for x in g['ids']).most_common(1)[0][0]
    if hint: g['title'] += f'  (was in: {hint})'; g['hint'] = hint
out += rest
(R / 'groups.json').write_text(json.dumps(out, indent=1))
print(sys.argv[1], len(out), 'groups:', len(seed['groups']), 'seeded,', len(rest), 'clusters from', len(todo), 'islands')
