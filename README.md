# 🌷 Hachimi-C's Glass Corner

零构建的 GitHub Pages 个人博客：磨砂玻璃 · 深浅色 · Markdown 文章 · KaTeX 公式 · 常驻音乐 · 右下角萌妹。

## 上线

1. 全部文件放进仓库 `Hachimi-C.github.io` 的**根目录**
2. **确认 `.nojekyll` 也在根目录**（关掉 Jekyll，否则 `.md` 会变 HTML，列表出现乱码）
3. Settings → Pages → `Deploy from a branch` → `main` / `/ (root)` → Save，等 1~10 分钟

本地预览别双击：`python3 -m http.server 8000`。

## 目录

```
index.html / post.html   首页 / 文章页
assets/site.js           全部交互   ← 升级只需覆盖它和 style.css
assets/style.css         皮肤
assets/waifu/            萌妹 GIF + waifu.json
blogs/*.md               每篇文章一个文件
blogs/manifest.json      索引（脚本自动维护）
music.json + music/      歌单 + 音频
.nojekyll                ⚠️ 别漏
```

## 发文章

```bash
python3 newpost.py "标题" -t 生活,碎碎念 -s "一句话摘要"
git add . && git commit -m "new post 🌷" && git push
```

或直接往 `blogs/` 丢一个 `.md`，首页会自动发现：

```markdown
---
title: 标题
date: 2026-12-10
tags: [随笔]
summary: 列表里的一句话
---

# 正文…
```

## 音乐

`music.json` 里**每首写一个 `{}`**；或只把 mp3 丢进 `music/` 让它自动发现（等 1~10 分钟）。
跑 `python3 newmusic.py` 可立即生成歌单。

播放器：`☰` 列表 / `🔁` 模式（顺序·单曲循环·随机）/ `⏮ ▶ ⏭`。切进文章**不断歌**。

## 萌妹

`assets/waifu/` 放 `idle.gif`、`blink.gif`、`happy.gif`、`wave.gif`、`shy.gif`，台词与动作在 `waifu.json`。
没传 GIF 就不显示；点她会笑/挥手 + 气泡，连点 3 下害羞 🫣。

## 公式

文章里直接写 `$$…$$`（块级）或 `$…$`（行内），自动用 KaTeX 排版，长公式可横滑；代码块里的 `$` 原样保留。

## 配置

| 改什么 | 在哪 |
| --- | --- |
| 用户名 / 仓库 | `site.js` 顶部 `CFG.owner` / `CFG.repo` |
| 头像 | 根目录 `avatar.png` |
| 一言 | `CFG.hitokoto` |
| 配色 | `style.css` 顶部 `--accent*` |
| 评论 | 装一次 [utterances](https://github.com/apps/utterances) 并开启 Issues；`CFG.comment: 'off'` 可关 |
| 主题 | 右上角 🌗：跟随系统 → 浅 → 深 |

> 💡 升级只需覆盖 `assets/site.js` + `assets/style.css`，文章、歌单、萌妹图都不用动。
> 右滑叫出侧栏 · 点任意处飘花 · 一言点一下换一句 · 搜索按 `Esc` 清空。

made with 💗 ☕ & a lot of blur by Hachimi-C
