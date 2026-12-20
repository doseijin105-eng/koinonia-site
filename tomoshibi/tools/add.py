#!/usr/bin/env python3
"""ともしびの記事を tomoshibi/data/*.json に1件足す（tomoshibi-data ブランチ専用）。
使い方: python3 tomoshibi/tools/add.py days|gospel|qa  < doc.json
同じ日付・回がすでにあれば何もしない。"""
import json, sys, pathlib
kind = sys.argv[1]
key = {"days": "date", "qa": "date", "gospel": "no"}[kind]
doc = json.load(sys.stdin)
if key not in doc:
    sys.exit(f"{key} がありません")
p = pathlib.Path(__file__).resolve().parent.parent / "data" / f"{kind}.json"
items = json.loads(p.read_text(encoding="utf-8")) if p.exists() else []
if any(x.get(key) == doc[key] for x in items):
    print("すでにあります:", doc[key]); sys.exit(0)
items.append(doc)
items.sort(key=lambda x: x[key], reverse=(key == "date"))
p.write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("追加しました:", kind, doc[key])
