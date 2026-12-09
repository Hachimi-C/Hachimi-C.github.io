<div align="center">

# 🌷 Hachimi-C's Glass Corner

> 🫧 一间会发光、会唱歌、还有人陪你聊天的小窝

`glassmorphism` · `auto dark` · `markdown blogs` · `zero build`

</div>

---

## 📁 目录长这样

```
index.html          首页：统计 / 搜索 / 标签 / 文章索引
post.html           文章阅读页：Markdown 渲染 + 评论
assets/style.css    磨砂玻璃皮肤 + 深浅色变量
assets/site.js      全部交互（主题/一言/萌妹/音乐/索引/特效）
blogs/*.md          每篇文章一个独立文件 ✨
blogs/manifest.json 文章清单（脚本自动维护）
music.json          歌单（配 music/ 里的 mp3）
newpost.py          一键发博小工具
```

## 🚀 上线三步

1. 把整个目录内容放进仓库 `Hachimi-C.github.io` 的**根目录**
2. `git add . && git commit -m "glass blog 🌷" && git push`
3. 仓库 **Settings → Pages** → `Deploy from a branch` → `main` / `/ (root)` → Save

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
| 萌妹立绘 / 动作 / 台词 | 见下方 [换上自己的萌妹 GIF](#-换上自己的萌妹-gif) 一节；不传图也能用 |
| 头像 | 根目录放 `avatar.png` |
| 配色 | `style.css` 顶部 `--accent / --accent2 / --accent3` |
| 主题 | 右上角按钮循环「跟随系统 → 浅 → 深」 |

## 🐱 换上自己的萌妹 GIF

> **先说原理**：一张 GIF 只会循环一个动作。想让「点一下眨眼、再点一下羞涩」，
> 就准备**几张不同的 GIF**，点的时候临时把立绘换成对应那张，播完再换回待机图。
> 台词语录则单独放在 `waifu.json` 里，改字不用碰代码 ✨

### 1. 文件放这里

```
assets/waifu/
├── waifu.json     ← 已自带，改台词 / 动作顺序就编辑它
├── idle.gif       ← 待机（平时显示，建议循环 2~4 秒）
├── blink.gif      ← 眨眼（1 秒左右的小动作）
├── shy.gif        ← 羞涩 / 脸红扭捏
└── happy.gif      ← 开心（可选，想加就加）
```

**只传一张也行**：把 `idle` 指过去，其余动作删掉 `img` 字段，
点击时靠内置 CSS 做眨眼 / 摇摆 / 弹跳，一样有反应，只是不换图。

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

- `idle`：待机图路径
- `actions[].name`：`blink` / `shy` / `happy` / `poke` 对应不同 CSS 动作，也能自定义任意名字（会走通用轻戳动画）
- `actions[].img`：点击时切换的 GIF；**删掉这一项就只靠 CSS 演**
- `actions[].duration`：多少毫秒后换回待机图
- `actions[].lines`：这个动作专属的**气泡台词**，随机抽一句
- `idleLines`：没人点时的自言自语，还有「说句话」按钮用
- `comboShy`：**连点几下会害羞**（默认 3 下触发 `shy`）
- `bubbleMs`：气泡停留时长

点击效果：普通点击按 `blink → shy → happy` 轮流换图并弹对应气泡；
连点 3 下必定脸红 🫣；「戳一下」按钮随机来一个动作；
动作结束自动回 `idle.gif`。缺图时会安全带回待机图，不会出现裂图。

> 💡 小彩蛋：就算一张图都没传，内置的 SVG 萌妹也会按同样逻辑眨眼、害羞、说话，
> 所以先传一张试试、慢慢补齐就好 🌷

## 🐾 内置小彩蛋

点击任意处会飘花 · 右下角萌妹能说话、换发色、收起 · 一言点一下换一句 ·
搜索按 `Esc` 清空 · 统计区含文章数/字数/标签数/最近更新/访客数

---

### ⚠️ 如果打开还是 README 内容

说明 Pages 没找到根目录的 `index.html`：检查文件名没带 `.txt`、确实在仓库根目录、
Pages 的分支选的是你推送的那个（`main` 还是 `master`），改完等 1~10 分钟再强刷。

<div align="center">made with 💗 ☕ & a lot of blur by Hachimi-C</div>
