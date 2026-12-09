<div align="center">

# 🌷 Hachimi-C's Glass Corner

> 🫧 一间会发光、会唱歌、还有人陪你聊天的小窝

`glassmorphism` · `auto dark` · `markdown blogs` · `zero build`

</div>

---

## 📁 目录长这样

```
.nojekyll           ⚠️ 关键！禁用 Jekyll，否则 .md 会被转成 HTML 导致列表乱码
index.html          首页：统计 / 搜索 / 标签 / 文章索引
post.html           文章阅读页：Markdown 渲染 + 评论
assets/style.css    磨砂玻璃皮肤 + 深浅色变量
assets/site.js      全部交互（主题/一言/萌妹/音乐/索引/特效）
assets/waifu/       萌妹 GIF + waifu.json（动作与台词）
blogs/*.md          每篇文章一个独立文件 ✨
blogs/manifest.json 文章清单（脚本自动维护）
music.json          歌单（配 music/ 里的 mp3）
newpost.py          一键发博小工具
```

## 🚀 上线三步

1. 把整个目录内容放进仓库 `Hachimi-C.github.io` 的**根目录**
2. `git add . && git commit -m "glass blog 🌷" && git push`
3. 仓库 **Settings → Pages** → `Deploy from a branch` → `main` / `/ (root)` → Save

> ### ⚠️ 列表出现 `<!DOCTYPE html …` 乱码？
> 这是 GitHub Pages 默认用 **Jekyll** 把 `blogs/*.md` 渲染成了 HTML，
> 前端 `fetch('blogs/xxx.md')` 拿到的是网页而不是 Markdown 源码。
> **必须保证仓库根目录有 `.nojekyll` 这个空文件**（本包已自带），
> 它会关掉 Jekyll，让 `.md` 原样作为静态文件提供。
> 补传后随便再 push 一次触发重新部署，等 1~10 分钟强刷即可。
> 代码里另外做了兜底：检测到 HTML 会自动改从 `raw.githubusercontent.com` /
> jsDelivr 拉原始 `.md`，双保险。

本地预览**不要双击打开**，要用小服务器（否则浏览器会拦 `fetch`）：

```bash
cd hachimi-blog
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## ✍️ 发新文章（两种方式，都会自动进索引）

**A. 一键脚本（推荐）**

```bash
python3 newpost.py "今天的月亮很好看" -t 生活,碎碎念 -s "一句话摘要"
git add . && git commit -m "new post 🌷" && git push
```

**B. 纯手动**：直接往 `blogs/` 丢一个 `.md`，开头写：

```markdown
---
title: 文章标题
date: 2026-12-10
tags: [生活, 代码]
summary: 列表里显示的一句话
---

# 正文开始…
```

> 原理：首页先读 `manifest.json`，**同时**通过 GitHub API 扫一遍 `blogs/` 目录，
> 两边合并去重。所以就算忘了跑脚本，新文件也会被自动发现（公开仓库、每小时 60 次限额，够用）。

## 💬 开启评论（只需做一次）

默认用 **utterances**（评论存在仓库 Issues 里）：

1. 到 <https://github.com/apps/utterances> 点 Install，选中你的站点仓库
2. 确认仓库 **Settings → General → Issues** 是开着的
3. 改 `assets/site.js` 顶部的 `CFG.owner` / `CFG.repo` 为你自己的

想换成 **giscus**（Discussions 版，支持表情回应）：仓库开 Discussions → 到
<https://giscus.app> 拿到 `repoId` 和 `categoryId` → 把 `CFG.comment` 改成 `'giscus'`
并填好两个 ID。设成 `'off'` 可关掉评论。

## 🎵 音乐

把自己的 mp3 放进 `music/`，再改 `music.json`：

```json
[
  { "title": "歌名", "artist": "谁唱的", "src": "music/xxx.mp3", "cover": "music/cover.jpg" }
]
```

播放器会自动读取，支持切歌、进度、封面旋转、收起。没有音频时会温柔提示，不会报错。

## 🫧 其它可改的小地方

| 想改什么 | 去哪改 |
| --- | --- |
| 一言接口 | `site.js` → `CFG.hitokoto`（改成你自己的 `/API/yiyan` 也行，兼容 `{hitokoto, from}`） |
| 萌妹立绘 / 动作 / 台词 | 见下方 [换上自己的萌妹 GIF](#-换上自己的萌妹-gif)；**已删掉内置预制小人**，没传 GIF 就不显示 |
| 头像 | 根目录放 `avatar.png`（侧栏顶部与首页 Hero 共用） |
| 配色 | `style.css` 顶部 `--accent / --accent2 / --accent3` |
| 主题 | 右上角按钮循环「跟随系统 → 浅 → 深」 |
| 导航 | 点顶栏 ☰ 或**在页面上右滑**叫出左侧抽屉，左滑 / 点空白 / Esc 收起 |

## 🐱 换上自己的萌妹 GIF

> **先说原理**：一张 GIF 只会循环一个动作。想让「静息左右看、时不时眨眼、
> 碰一下笑或挥手、连点会害羞」，就准备**几张不同的 GIF**，
> 触发时临时把立绘换成对应那张，播完再换回 `idle.gif`。
> 台词气泡则单独放在 `waifu.json`，改字不用碰代码 ✨
>
> 立绘固定在**右下角**（贴边对齐），气泡浮在**头顶正上方**（不会压到脸或正文），
> 原来那排「说句话 / 戳一下 / 收起」按钮已经全部去掉，所有交互都是**点她本人**。
> 站里**不再附带任何内置 / 预制立绘**：你不传 GIF，右下角就完全是空的。

### 1. 文件放这里

```
assets/waifu/
├── waifu.json     ← 已自带：动作顺序、台词、点击池、眨眼节奏
├── idle.gif       ← 静息（平时显示；建议本身带轻微左右张望，效果最好）
├── blink.gif      ← 眨眼（1 秒左右的小动作，用于自动眨眼）
├── happy.gif      ← 笑（碰一下随机出现）
├── wave.gif       ← 挥手招呼（碰一下随机出现）
└── shy.gif        ← 羞涩 / 脸红扭捏（连点触发）
```

**只传一张 `idle.gif` 也行**：静息会用 CSS 做左右张望 + 呼吸晃动，
自动眨眼、笑、挥手、害羞都退化为 CSS 动画，照常有气泡台词，只是不换图。
想要真正的「眨眼动图」，补一张 `blink.gif` 即可。

### 2. 上传到 GitHub（任选一种）

**A. 网页拖拽**（最省事）
仓库页 → **Add file → Upload files** → 把整个 `assets/waifu/` 文件夹拖进去 →
确认路径显示 `assets/waifu/xxx.gif` → **Commit changes**

**B. 命令行**

```bash
mkdir -p assets/waifu
cp ~/Downloads/idle.gif ~/Downloads/blink.gif ~/Downloads/shy.gif assets/waifu/
git add assets/waifu && git commit -m "my waifu gifs 🐱" && git push
```

推完等 1~10 分钟，强刷页面（Ctrl+F5）就生效，**不用改 HTML、不用改 JS**。

### 3. 图片小建议

| 项目 | 建议 |
| --- | --- |
| 文件名 | 全小写英文，别用中文/空格，`IDLE.GIF` ≠ `idle.gif` |
| 背景 | 透明底（PNG / GIF / WebP 都支持），不然会有一块方块 |
| 尺寸 | 约 200×260，站点按 132×168 显示，太大浪费流量 |
| 体积 | 单张压到 1MB 内，GIF 用 ezgif 压帧率/减色 |

### 4. 台词与行为

打开 `assets/waifu/waifu.json`：

- `idle`：静息图路径
- `actions[].name`：`blink` / `happy` / `wave` / `shy` 对应不同 CSS 动作
- `actions[].img`：触发时切换的 GIF；**删掉这一项就只靠 CSS 演**
- `actions[].duration`：多少毫秒后换回静息图
- `actions[].lines`：这个动作专属的**气泡台词**，随机抽一句
- `pokeActions`：**碰一下在这里随机抽**（默认 `["happy","wave"]` = 笑 / 挥手招呼）
- `idleLines`：刚进页面时的一句招呼（静息期间不自动唠叨）
- `comboShy`：**连点几下会害羞**（默认 3 下触发 `shy` + 羞涩气泡）
- `autoBlink`：`{min,max}` 毫秒，静息时随机间隔自动切一次眨眼图（不弹气泡）
- `bubbleMs`：气泡停留时长

行为一览：

| 状态 | 表现 |
| --- | --- |
| 静息 | `idle.gif` 循环 + CSS 左右张望、轻微呼吸；每隔 4~9 秒随机插播一次 `blink.gif` |
| 碰一下 | 随机「笑」或「挥手招呼」+ 对应台词气泡 🌷👋 |
| 连点 3 下 | 必定害羞 🫣 + 羞涩台词气泡 |
| 动作结束 | 自动换回 `idle.gif`，气泡淡出 |

缺动作图时会自动退回静息图，不会出现裂图；`idle.gif` 都没有时右下角**什么都不显示**，
也不会再冒出默认的 SVG 小人。想暂时藏起来，可以只删 `idle.gif` 或在 `waifu.json` 把 `idle` 改成一个不存在的路径 🌙

## 🧭 顶栏与左侧抽屉

顶栏永远只有**一行**：`☰` 汉堡 + 站点名 + 主题按钮，导航全部搬进左侧抽屉。
抽屉顶部是 `avatar.png` 头像与名字 **Hachimi-C**（没传头像会显示 🌷 占位）。

- **展开**：点 ☰，或在页面任意处**向右滑**
- **收起**：向左滑 / 点遮罩空白处 / 点抽屉里 ✕ / 按 `Esc`
- 抽屉打开时锁定背景滚动，竖向滑动不会误触

## 🐾 内置小彩蛋

点击任意处会飘花 · 顶栏一行 + 可右滑叫出的侧栏 · 右下萌妹静息左右张望 /
时不时眨眼 / 点一下笑或挥手 / 连点害羞 · 一言点一下换一句 · 搜索按 `Esc` 清空 ·
统计区含文章数 / 字数 / 标签数 / 最近更新 / 访客数

---

### ⚠️ 如果打开还是 README 内容

说明 Pages 没找到根目录的 `index.html`：检查文件名没带 `.txt`、确实在仓库根目录、
Pages 的分支选的是你推送的那个（`main` 还是 `master`），改完等 1~10 分钟再强刷。

<div align="center">made with 💗 ☕ & a lot of blur by Hachimi-C</div>
