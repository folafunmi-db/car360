#!/bin/sh
# Prepare review material for one model: geometry facts, seeded groups, clusters, render sheets.
# Usage: PY=/path/to/python-with-numpy-and-pillow scripts/part-labels/prepare.sh <assetId>
set -e
id="$1"; PY="${PY:-python3}"; here="$(dirname "$0")"
node "$here/extract.mjs" "$id" >/dev/null
node "$here/seed.mjs" "$id" >/dev/null
python3 "$here/cluster.py" "$id"
dir="$here/../../artifacts/part-labels/$id"
rm -f "$dir"/renders/g-*.png "$dir"/renders/overview.png
"$PY" "$here/render.py" "$id" overview >/dev/null
"$PY" "$here/render.py" "$id" sheets "$dir/groups.json" g 10 >/dev/null
