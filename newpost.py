#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""一键发博：生成 blogs/ 下的独立 .md，并自动更新 blogs/manifest.json

用法：
    python3 newpost.py "文章标题"
    python3 newpost.py "今天的月亮" -t 生活,碎碎念 -s "一句话摘要"
    python3 newpost.py "补记" -d 2026-12-01
"""
import argparse
import json
import re
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parent
BLOGS = ROOT / "blogs"
MANIFEST = BLOGS / "manifest.json"
BLOGS.mkdir(exist_ok=True)


def slugify(text: str) -> str:
    s = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", text.strip(), flags=re.UNICODE)
    s = re.sub(r"-{2,}", "-", s).strip("-").lower()
    return (s[:40] or "post")


def main():
    ap = argparse.ArgumentParser(description="给玻璃小窝添一篇新文章 🌷")
    ap.add_argument("title", help="文章标题")
    ap.add_argument("-t", "--tags", default="随笔", help="标签，逗号分隔")
    ap.add_argument("-s", "--summary", default="", help="一句话摘要")
    ap.add_argument("-d", "--date", default=date.today().isoformat(), help="日期 YYYY-MM-DD")
    a = ap.parse_args()

    tags = [t.strip() for t in re.split(r"[,，]", a.tags) if t.strip()]
    summary = a.summary or f"写于 {a.date} 的一篇小记，点开看看～"

    base = f"{a.date}-{slugify(a.title)}"
    path = BLOGS / f"{base}.md"
    i = 2
    while path.exists():
        path = BLOGS / f"{base}-{i}.md"
        i += 1

    path.write_text(
        "---\n"
        f"title: {a.title}\n"
        f"date: {a.date}\n"
        "tags: [" + ", ".join(tags) + "]\n"
        f"summary: {summary}\n"
        "---\n\n"
        f"# {a.title}\n\n"
        "在这里开始写正文吧，支持 **粗体**、`行内代码`、列表、引用、表格和代码块 ✨\n\n"
        "> 慢慢来，比较快。\n\n"
        "写完后 `git add . && git commit -m \"new post 🌷\" && git push`，\n"
        "首页索引会自动把它抱出来～\n",
        encoding="utf-8",
    )

    rel = f"blogs/{path.name}"
    files = []
    if MANIFEST.exists():
        try:
            old = json.loads(MANIFEST.read_text(encoding="utf-8"))
            files = [f if isinstance(f, str) else f.get("file", "") for f in (old if isinstance(old, list) else old.get("files", []))]
        except Exception:
            pass
    if rel not in files:
        files.append(rel)
    files = sorted(set(filter(None, files)), reverse=True)
    MANIFEST.write_text(json.dumps(files, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"🌷 已生成：{rel}")
    print(f"📖 索引已更新：共 {len(files)} 篇")
    print("   接下来：git add . && git commit -m \"new post 🌷\" && git push")


if __name__ == "__main__":
    main()
