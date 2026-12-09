#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""扫描 music/ 里的音频，生成多首歌的 music.json（可选工具）

    python3 newmusic.py
    git add music.json music/ && git commit -m "my playlist 🎵" && git push

会保留 music.json 里已经手写的歌名 / 歌手 / 封面，只补新文件。
线上不跑这个也行：播放器会通过 GitHub API 自动发现 music/ 下的新音频。
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
MUSIC = ROOT / "music"
EXT = re.compile(r"\.(mp3|m4a|aac|ogg|oga|wav|flac|webm|opus)$", re.I)


def pretty(name: str) -> str:
    s = EXT.sub("", name)
    s = re.sub(r"^\d+[\s._-]+", "", s)      # 去掉 01- / 02_ 之类序号
    s = re.sub(r"[_-]+", " ", s).strip()
    return s or name


def main():
    old = {}
    cfg = ROOT / "music.json"
    if cfg.exists():
        try:
            j = json.loads(cfg.read_text(encoding="utf-8"))
            arr = j if isinstance(j, list) else (j.get("list") or j.get("songs") or j.get("tracks") or [])
            for x in arr:
                if isinstance(x, dict) and x.get("src"):
                    old[str(x["src"]).lstrip("./")] = x
        except Exception:
            pass

    files = sorted((f for f in MUSIC.iterdir() if f.is_file() and EXT.search(f.name)),
                   key=lambda f: f.name.lower()) if MUSIC.exists() else []
    out = []
    for f in files:
        src = f"music/{f.name}"
        prev = old.get(src, {})
        cover = prev.get("cover") or ""
        if not cover:  # 同名封面自动认领
            for ext in (".jpg", ".jpeg", ".png", ".webp"):
                c = MUSIC / (f.stem + ext)
                if c.exists():
                    cover = f"music/{c.name}"
                    break
        out.append({
            "title": prev.get("title") or pretty(f.name),
            "artist": prev.get("artist") or "Hachimi-C",
            "src": src,
            "cover": cover
        })

    cfg.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"🎵 已生成 music.json：共 {len(out)} 首")
    for i, x in enumerate(out, 1):
        print(f"  {i:02d}. {x['title']}  ← {x['src']}")
    if not out:
        print("  把 mp3 放进 music/ 再跑一次就好～")


if __name__ == "__main__":
    main()
