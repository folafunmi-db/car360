#!/usr/bin/env python3
"""Compare same-content browser PNGs. No tolerance: any changed pixel fails."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageChops
p = argparse.ArgumentParser(description=__doc__)
p.add_argument('before', type=Path)
p.add_argument('after', type=Path)
p.add_argument('--diff', type=Path)
a = p.parse_args()
before, after = Image.open(a.before).convert('RGB'), Image.open(a.after).convert('RGB')
if before.size != after.size:
    raise SystemExit('FAIL: screenshot dimensions differ')
difference = ImageChops.difference(before, after)
changed = sum(pixel != (0, 0, 0) for pixel in difference.getdata())
if a.diff:
    difference.save(a.diff)
print(json.dumps({'before':str(a.before),'after':str(a.after),'width':before.width,'height':before.height,'changedPixels':changed,'maximumChannelDifference':max(hi for lo, hi in difference.getextrema()),'beforeSha256':hashlib.sha256(a.before.read_bytes()).hexdigest(),'afterSha256':hashlib.sha256(a.after.read_bytes()).hexdigest()},indent=2))
raise SystemExit(1 if changed else 0)
