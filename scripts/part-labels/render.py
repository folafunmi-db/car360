"""Software renderer for V6 labelling review (numpy + Pillow, no GPU).

Reads artifacts/part-labels/<id>/{islands.json,geometry.bin} from extract.mjs.
  render.py <id> overview                 -> renders/overview.png (six whole-model views)
  render.py <id> sheets groups.json NAME  -> renders/NAME-01.png ... (one tile per group)
groups.json: [{"key": str, "title": str, "ids": [part ids]}]
Each tile: close-up of the group alone, plus two whole-engine context views with the
group in orange (visible) and blue x-ray (hidden behind other parts).
These are review aids, not a source of engineering identity.
"""
import json, sys, math
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[2] / 'artifacts' / 'part-labels' / sys.argv[1]
meta = json.loads((ROOT / 'islands.json').read_text())
raw = (ROOT / 'geometry.bin').read_bytes()
ISL = meta['islands']
INDEX = {i['id']: n for n, i in enumerate(ISL)}

def tris(n):
    i = ISL[n]
    P = np.frombuffer(raw, np.float32, i['vertexCount'] * 3, i['vertexOffset']).reshape(-1, 3)
    I = np.frombuffer(raw, np.uint32, i['indexCount'], i['indexOffset']).reshape(-1, 3)
    return P[I]  # (T,3,3)

ALL = [tris(n) for n in range(len(ISL))]
OWNER = np.concatenate([np.full(len(t), n, np.int32) for n, t in enumerate(ALL)])
TRI = np.concatenate(ALL)
CENTER = (np.array(meta['bounds'][0]) + np.array(meta['bounds'][1])) / 2

def rot(yaw, pitch):
    y, p = math.radians(yaw), math.radians(pitch)
    Ry = np.array([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]])
    Rx = np.array([[1, 0, 0], [0, math.cos(p), -math.sin(p)], [0, math.sin(p), math.cos(p)]])
    return Rx @ Ry

# Camera looks down -Z in view space; yaw rotates the model about +Y (display up).
VIEWS = {'front-left': rot(35, 25), 'top': rot(0, 89), 'rear-right': rot(215, 25),
         '+X side': rot(-90, 0), '-X side': rot(90, 0), '+Z side': rot(0, 0), '-Z side': rot(180, 0)}
LIGHT = np.array([0.35, 0.55, 0.75]); LIGHT /= np.linalg.norm(LIGHT)

def samples(T, px):
    """Points covering triangles at roughly pixel density (px = metres per pixel)."""
    a, b, c = T[:, 0], T[:, 1], T[:, 2]
    n = np.cross(b - a, c - a); area = np.linalg.norm(n, axis=1) / 2
    k = np.clip(np.ceil(area / (px * px) * 2), 1, 64).astype(int)
    rep = np.repeat(np.arange(len(T)), k)
    r1 = np.sqrt(np.random.default_rng(1).random(len(rep))); r2 = np.random.default_rng(2).random(len(rep))
    pts = (1 - r1)[:, None] * a[rep] + (r1 * (1 - r2))[:, None] * b[rep] + (r1 * r2)[:, None] * c[rep]
    # Include vertices so thin parts never vanish.
    pts = np.concatenate([pts, a, b, c]); tri = np.concatenate([rep, *(np.arange(len(T)),) * 3])
    nn = n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    return pts, tri, nn

def project(pts, R, center, scale, size):
    v = (pts - center) @ R.T
    x = (v[:, 0] * scale + size / 2).astype(int); y = (size / 2 - v[:, 1] * scale).astype(int)
    ok = (x >= 0) & (x < size) & (y >= 0) & (y < size)
    return x, y, v[:, 2], ok

def zbuffer(T, owner, R, center, extent, size):
    scale = size * 0.9 / extent; pts, tri, nn = samples(T, 1 / scale)
    x, y, z, ok = project(pts, R, center, scale, size)
    pix = (y * size + x)[ok]; z = z[ok]; tri = tri[ok]
    order = np.argsort(-z)  # camera at +Z: larger z is nearer
    pix, tri = pix[order], tri[order]
    u, first = np.unique(pix, return_index=True)
    idbuf = np.full(size * size, -1, np.int32); idbuf[u] = owner[tri[first]]
    shade = np.zeros(size * size, np.float32)
    shade[u] = 0.35 + 0.65 * np.abs((nn[tri[first]] @ R.T) @ LIGHT)
    return idbuf.reshape(size, size), shade.reshape(size, size), (x, y, ok, scale)

EXTENT = float(np.max(np.array(meta['bounds'][1]) - np.array(meta['bounds'][0]))) * 1.05
_cache = {}
def scene(view, size):
    k = (view, size)
    if k not in _cache:
        _cache[k] = zbuffer(TRI, OWNER, VIEWS[view], CENTER, EXTENT, size)[:2]
    return _cache[k]

GREY = np.array([200, 200, 205]); HI = np.array([255, 120, 0]); XRAY = np.array([40, 120, 255])

def context(view, ids, size):
    idbuf, shade = scene(view, size)
    img = np.full((size, size, 3), 255, np.float32)
    bg = idbuf < 0
    img[~bg] = (GREY[None] * shade[~bg][:, None]) * 0.9 + 25
    mask = np.isin(idbuf, ids)
    img[mask] = HI[None] * (0.55 + 0.45 * shade[mask][:, None])
    # x-ray: target pixels hidden behind other parts
    T = np.concatenate([ALL[n] for n in ids])
    pts = np.concatenate([T[:, 0], T[:, 1], T[:, 2], T.mean(1)])
    x, y, _, ok = project(pts, VIEWS[view], CENTER, size * 0.9 / EXTENT, size)
    hp = np.zeros((size, size), bool); hp[y[ok], x[ok]] = True
    hidden = hp & ~mask
    img[hidden] = img[hidden] * 0.35 + XRAY * 0.65
    return Image.fromarray(img.clip(0, 255).astype(np.uint8))

def closeup(ids, size, view='front-left'):
    T = np.concatenate([ALL[n] for n in ids]); owner = np.concatenate([np.full(len(ALL[n]), n) for n in ids])
    lo, hi = T.reshape(-1, 3).min(0), T.reshape(-1, 3).max(0)
    idbuf, shade, _ = zbuffer(T, owner, VIEWS[view], (lo + hi) / 2, max(float(np.max(hi - lo)) * 1.1, 1e-4), size)
    img = np.full((size, size, 3), 255, np.float32); m = idbuf >= 0
    img[m] = HI[None] * 0.25 + (GREY[None] * 0.75) * shade[m][:, None]
    return Image.fromarray(img.clip(0, 255).astype(np.uint8)), hi - lo

def tile(group, panel=180):
    ids = [INDEX[i] for i in group['ids']]
    one = ids[:1] if group.get('kind') == 'family' else ids  # families: show one example close up
    a, dims = closeup(one, panel); b = closeup(one, panel, 'top')[0]
    c = context('front-left', ids, panel); d = context('rear-right', ids, panel); e = context('top', ids, panel)
    t = Image.new('RGB', (panel * 5, panel + 34), 'white')
    for k, im in enumerate([a, b, c, d, e]): t.paste(im, (panel * k, 34))
    dr = ImageDraw.Draw(t)
    mats = sorted({m.split('__')[-1].replace('_a01', '').replace('_b01', '') for n in ids for m in ISL[n]['materials']})
    dr.text((4, 2), f"{group['key']}  {group.get('title', '')}  n={len(ids)}  {'x'.join(f'{v*1000:.0f}' for v in dims)}mm", fill='black')
    dr.text((4, 17), ('mat: ' + ', '.join(mats))[:150], fill=(90, 90, 90))
    for k in range(1, 5): dr.line([(panel * k, 34), (panel * k, panel + 34)], fill=(220, 220, 220))
    return t

def sheets(groups, name, per=8):
    out = []
    for s in range(0, len(groups), per):
        tiles = [tile(g) for g in groups[s:s + per]]
        sheet = Image.new('RGB', (tiles[0].width, sum(t.height for t in tiles)), 'white'); y = 0
        for t in tiles: sheet.paste(t, (0, y)); y += t.height
        p = ROOT / 'renders' / f'{name}-{s // per + 1:02}.png'; p.parent.mkdir(parents=True, exist_ok=True); sheet.save(p); out.append(str(p))
    return out

def overview(size=520):
    names = ['front-left', 'rear-right', 'top', '+X side', '-X side', '+Z side']
    im = Image.new('RGB', (size * 3, size * 2 + 20), 'white'); dr = ImageDraw.Draw(im)
    for k, v in enumerate(names):
        idbuf, shade = scene(v, size)
        img = np.full((size, size, 3), 255, np.float32); m = idbuf >= 0
        img[m] = GREY[None] * shade[m][:, None]
        im.paste(Image.fromarray(img.astype(np.uint8)), ((k % 3) * size, (k // 3) * size + 20))
        dr.text(((k % 3) * size + 6, (k // 3) * size + 22), v, fill='red')
    p = ROOT / 'renders' / 'overview.png'; p.parent.mkdir(parents=True, exist_ok=True); im.save(p); return p

if __name__ == '__main__':
    if sys.argv[2] == 'overview': print(overview())
    elif sys.argv[2] == 'sheets':
        print('\n'.join(sheets(json.loads(Path(sys.argv[3]).read_text()), sys.argv[4], int(sys.argv[5]) if len(sys.argv) > 5 else 8)))
