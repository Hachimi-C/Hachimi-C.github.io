/* ============ Hachimi-C · Glass Blog · core ============ */
const CFG = {
  owner: 'Hachimi-C',                 // ← 改成你的 GitHub 用户名
  repo : 'Hachimi-C.github.io',      // ← 改成你的仓库名
  hitokoto: 'https://v1.hitokoto.cn/?c=a&c=b&c=c&c=d&encode=json',
  // 想换成自己的一言接口，只改上面这一行即可（返回 {hitokoto, from} 或纯字符串都兼容）
  comment: 'utterances',             // 'utterances' | 'giscus' | 'off'
  giscusRepoId: '',                  // 用 giscus 时填
  giscusCategoryId: ''               // 用 giscus 时填
};

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- 1. 主题：跟随系统 / 手动切换 ---------- */
const mq = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme(t) {
  const mode = (t === 'light' || t === 'dark') ? t : (mq.matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = mode;
  const btn = $('#themeBtn');
  if (btn) btn.textContent = t === 'light' ? '☀️' : t === 'dark' ? '🌙' : '🌗';
  if (btn) btn.title = '当前：' + (t === 'light' ? '浅色' : t === 'dark' ? '深色' : '跟随系统') + '（点击切换）';
  // 通知评论组件换肤
  const uf = $('iframe.utterances-frame');
  if (uf) uf.contentWindow.postMessage({ type: 'set-theme', theme: mode === 'dark' ? 'github-dark' : 'github-light' }, '*');
  const gf = $('iframe.giscus-frame');
  if (gf) gf.contentWindow.postMessage({ giscus: { setConfig: { theme: mode === 'dark' ? 'dark' : 'light' } } }, '*');
}
function initTheme() {
  let t = localStorage.getItem('hb-theme') || 'sys';
  applyTheme(t);
  mq.addEventListener('change', () => { if ((localStorage.getItem('hb-theme') || 'sys') === 'sys') applyTheme('sys'); });
  $('#themeBtn')?.addEventListener('click', () => {
    t = t === 'sys' ? 'light' : t === 'light' ? 'dark' : 'sys';
    if (t === 'sys') localStorage.removeItem('hb-theme'); else localStorage.setItem('hb-theme', t);
    applyTheme(t);
  });
}

/* ---------- 2. 点击特效 ---------- */
const FX = ['🌸','✨','💗','⭐','🌷','🫧','💫','🩷','~'];
function initClickFX() {
  document.addEventListener('click', e => {
    const s = document.createElement('span');
    s.className = 'clickfx'; s.textContent = FX[Math.floor(Math.random() * FX.length)];
    s.style.left = e.clientX + 'px'; s.style.top = e.clientY + 'px';
    document.body.appendChild(s); setTimeout(() => s.remove(), 900);
    const r = document.createElement('span');
    r.className = 'ripple'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    document.body.appendChild(r); setTimeout(() => r.remove(), 600);
  }, { passive: true });
}

/* ---------- 3. 右下角二次元萌妹 ---------- */
const LINES = [
  '欢迎来到 Hachimi-C 的小窝～ 🌷','今天也要元气满满哦！ ✨','要一起听首歌吗？ 🎵',
  '摸摸头是可以的啦… 只可以一下下！ 💗','新文章写好记得 push 上来呀～','星星掉进你的眼睛里了 ⭐',
  'Stay curious, stay cozy. 🫧','博客会自动更新，超省心的！','要不要切个深色模式看看？ 🌙',
  '你点我一下，我就开心一下 🐾'
];
const HAIRS = ['#f7a8c8', '#a78bfa', '#7fd8f5', '#ffcf8b', '#9ad9b0'];
// 自定义萌妹：台词与动作全部写在 assets/waifu/waifu.json，这里只放默认值
const WAIFU_DEFAULT = {
  idle: 'assets/waifu/idle.gif',
  actions: [
    { name: 'blink', img: 'assets/waifu/blink.gif', duration: 1300,
      lines: ['诶？被你看到啦 👀', '眨眨眼～ ✨', '嗯哼，我在的！'] },
    { name: 'shy', img: 'assets/waifu/shy.gif', duration: 2800,
      lines: ['别、别一直盯着看啦… 💗', '呜…有点不好意思 🫣', '只可以看一下下哦！'] },
    { name: 'happy', img: 'assets/waifu/happy.gif', duration: 2200,
      lines: ['嘿嘿，又见面啦 🌷', '今天也要元气满满！', '被戳到啦，好开心 ✨'] }
  ],
  idleLines: ['欢迎来到小窝～ 🌷', '今天也要元气满满哦！ ✨', '要一起听首歌吗？ 🎵',
              '新文章写好记得 push 上来呀～', 'Stay curious, stay cozy. 🫧'],
  comboShy: 3,   // 连点几下会害羞
  bubbleMs: 3600
};
function mountWaifu() {
  document.body.insertAdjacentHTML('beforeend', `
  <div id="waifu">
    <div class="bubble" id="wbubble">嗨嗨～ 👋</div>
    <svg class="girl" id="wgirl" viewBox="0 0 132 168" xmlns="http://www.w3.org/2000/svg" aria-label="萌妹">
      <style>
        .eye{transform-origin:center;animation:bl 4.2s infinite}
        @keyframes bl{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.08)}}
        .hair{fill:var(--hair,#f7a8c8)}
      </style>
      <defs>
        <linearGradient id="dress" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#fff0f6"/><stop offset="1" stop-color="#d9c9ff"/>
        </linearGradient>
      </defs>
      <!-- 双马尾 -->
      <ellipse class="hair" cx="20" cy="72" rx="15" ry="30" transform="rotate(-14 20 72)"/>
      <ellipse class="hair" cx="112" cy="72" rx="15" ry="30" transform="rotate(14 112 72)"/>
      <ellipse cx="17" cy="104" rx="9" ry="14" fill="#ffe1ef"/>
      <ellipse cx="115" cy="104" rx="9" ry="14" fill="#ffe1ef"/>
      <!-- 身体 / 裙 -->
      <path d="M42 112 Q66 102 90 112 L102 160 Q66 170 30 160 Z" fill="url(#dress)" stroke="#fff" stroke-width="2"/>
      <path d="M42 112 Q66 122 90 112" fill="none" stroke="#e7b6d6" stroke-width="3"/>
      <rect x="58" y="100" width="16" height="14" rx="6" fill="#ffe6d2"/>
      <!-- 头 -->
      <circle class="hair" cx="66" cy="66" r="42"/>
      <circle cx="66" cy="70" r="35" fill="#ffe9dc"/>
      <!-- 刘海 -->
      <path class="hair" d="M31 62 Q34 28 66 26 Q98 28 101 62 Q88 46 78 52 Q68 40 56 52 Q44 46 31 62 Z"/>
      <!-- 发饰小猫 -->
      <path class="hair" d="M88 30 l7 -12 8 9 8 -9 6 13 Z"/>
      <circle cx="95" cy="32" r="2.4" fill="#fff"/><circle cx="107" cy="32" r="2.4" fill="#fff"/>
      <!-- 眼 -->
      <g class="eye"><ellipse cx="52" cy="72" rx="7.5" ry="9.5" fill="#fff"/>
        <ellipse cx="52" cy="73" rx="5.5" ry="7.5" fill="#6b4a8f"/>
        <circle cx="50" cy="70" r="2.2" fill="#fff"/></g>
      <g class="eye"><ellipse cx="80" cy="72" rx="7.5" ry="9.5" fill="#fff"/>
        <ellipse cx="80" cy="73" rx="5.5" ry="7.5" fill="#6b4a8f"/>
        <circle cx="78" cy="70" r="2.2" fill="#fff"/></g>
      <!-- 腮红 + 嘴 -->
      <ellipse cx="42" cy="84" rx="6" ry="3.4" fill="#ffb6c1" opacity=".75"/>
      <ellipse cx="90" cy="84" rx="6" ry="3.4" fill="#ffb6c1" opacity=".75"/>
      <path d="M62 86 Q66 91 70 86" fill="none" stroke="#d4738f" stroke-width="2" stroke-linecap="round"/>
    </svg>
    <div class="tools">
      <button id="wTalk">说句话</button><button id="wHair">戳一下</button><button id="wHide">收起</button>
    </div>
  </div>
  <button class="iconbtn glass" id="waifuShow" title="叫萌妹出来">🐱</button>`);

  const w = $('#waifu'), bub = $('#wbubble');
  let timer, backTimer, comboTimer, hi = 0;
  let cfg = null, imgReady = false, combo = 0, actIdx = -1;
  const pick = a => (a && a.length) ? a[Math.floor(Math.random() * a.length)] : '';
  const idle = () => pick((cfg && cfg.idleLines) || LINES);
  const bust = u => u + (u.includes('?') ? '&' : '?') + 't=' + Date.now(); // 强制 GIF 从头播
  const probe = u => new Promise(res => { const t = new Image();
    t.onload = () => res(true); t.onerror = () => res(false); t.src = bust(u); });
  const say = (txt, ms) => {
    bub.textContent = txt; bub.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => bub.classList.remove('show'), ms || (cfg && cfg.bubbleMs) || 3600);
  };
  const setImg = u => {
    const g = $('#wgirl');
    if (!imgReady || !g || g.tagName !== 'IMG' || !u) return;
    const back = cfg && cfg.idle;
    g.onerror = () => { if (back) g.src = bust(back); g.onerror = null; };
    g.src = bust(u);
  };
  const upgrade = u => { const g = $('#wgirl');
    if (g) g.outerHTML = `<img class="girl" id="wgirl" src="${bust(u)}" alt="waifu">`;
    imgReady = true; };

  // 播放一个动作：切 GIF + 弹对应台词气泡 + CSS 反馈，结束后回待机
  function act(a) {
    if (!a) return;
    clearTimeout(backTimer);
    w.dataset.act = a.name || 'poke';
    if (a.img && a._ok !== false) setImg(a.img);
    say(pick(a.lines) || idle());
    backTimer = setTimeout(() => {
      w.dataset.act = '';
      if (cfg && cfg.idle) setImg(cfg.idle);
    }, a.duration || 1600);
  }
  function onPoke() {
    combo++; clearTimeout(comboTimer); comboTimer = setTimeout(() => combo = 0, 1800);
    const list = cfg && cfg.actions;
    if (list && list.length) {
      const shy = list.find(a => a.name === 'shy');
      if (shy && combo >= (cfg.comboShy || 3)) { combo = 0; act(shy); return; }
      actIdx = (actIdx + 1) % list.length;
      act(list[actIdx]);
    } else {
      clearTimeout(backTimer);
      w.dataset.act = 'poke';
      say(idle());
      backTimer = setTimeout(() => w.dataset.act = '', 500);
    }
  }

  // 用事件委托，换成任意图片后点击依然生效
  w.addEventListener('click', e => { if (e.target.closest('#wgirl')) onPoke(); });
  $('#wTalk').addEventListener('click', () => say(idle()));
  $('#wHair').addEventListener('click', () => {
    const list = cfg && cfg.actions;
    if (list && list.length) { act(list[Math.floor(Math.random() * list.length)]); return; }
    hi = (hi + 1) % HAIRS.length; w.style.setProperty('--hair', HAIRS[hi]);
    say('新发色，好看吗？ 💇‍♀️');
  });
  $('#wHide').addEventListener('click', () => { w.classList.add('hidden'); $('#waifuShow').style.display = 'block'; say('那我先躲起来啦～'); });
  $('#waifuShow').addEventListener('click', () => { w.classList.remove('hidden'); $('#waifuShow').style.display = 'none'; say('我回来啦！ 🐾'); });
  setTimeout(() => say(idle()), 1400);
  setInterval(() => { if (!w.classList.contains('hidden') && Math.random() < .45) say(idle()); }, 14000);

  // 渐进升级：① waifu.json 多动作 ② 单张 waifu.png ③ 内置 SVG（没图也能眨眼/害羞）
  (async () => {
    try {
      const r = await fetch('assets/waifu/waifu.json');
      if (r.ok) {
        const j = await r.json();
        cfg = Object.assign({}, WAIFU_DEFAULT, j);
        // 预检每个动作贴图，缺图就只靠 CSS 演，不会出现裂图
        cfg.actions = await Promise.all((cfg.actions || []).map(async a =>
          Object.assign({}, a, { _ok: a.img ? await probe(a.img) : false })));
        if (cfg.idle && await probe(cfg.idle)) { upgrade(cfg.idle); return; }
      }
    } catch (e) {}
    if (await probe('assets/waifu.png')) upgrade('assets/waifu.png');
  })();
}

/* ---------- 4. 音乐播放器 ---------- */
function mountPlayer() {
  document.body.insertAdjacentHTML('beforeend', `
  <div class="glass" id="player">
    <button class="fold" id="pFold" title="收起/展开">◀</button>
    <div class="cover" id="pCover"></div>
    <div class="info">
      <div class="t" id="pTitle">♪ 小窝 BGM</div>
      <div class="a" id="pArtist">读取 music.json…</div>
      <div class="bar"><i id="pBar"></i></div>
    </div>
    <div class="ctrl">
      <button id="pPrev">⏮</button><button id="pPlay">▶</button><button id="pNext">⏭</button>
    </div>
  </div>`);
  const audio = new Audio(); audio.preload = 'metadata';
  let list = [], cur = 0, folded = false;
  const setInfo = (t, a, cover) => {
    $('#pTitle').textContent = t; $('#pArtist').textContent = a;
    $('#pCover').style.background = cover ? `url("${cover}") center/cover` : 'linear-gradient(135deg,var(--accent),var(--accent2))';
  };
  const play = () => { if (!list.length) return;
    audio.src = list[cur].src; setInfo(list[cur].title, list[cur].artist || 'Hachimi-C', list[cur].cover);
    audio.play().then(() => { $('#pPlay').textContent = '⏸'; $('#player').classList.add('playing'); })
      .catch(() => { $('#pArtist').textContent = '音频加载失败，检查 music/ 路径'; });
  };
  const toggle = () => { if (!list.length) return; audio.paused ? (audio.src ? audio.play() : play()) : audio.pause(); };
  $('#pPlay').addEventListener('click', toggle);
  $('#pNext').addEventListener('click', () => { cur = (cur + 1) % list.length; play(); });
  $('#pPrev').addEventListener('click', () => { cur = (cur - 1 + list.length) % list.length; play(); });
  $('#pFold').addEventListener('click', () => { folded = !folded; $('#player').classList.toggle('mini', folded); $('#pFold').textContent = folded ? '▶' : '◀'; });
  audio.addEventListener('play',  () => { $('#pPlay').textContent = '⏸'; $('#player').classList.add('playing'); });
  audio.addEventListener('pause', () => { $('#pPlay').textContent = '▶'; $('#player').classList.remove('playing'); });
  audio.addEventListener('ended', () => { cur = (cur + 1) % list.length; play(); });
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) $('#pBar').style.width = (audio.currentTime / audio.duration * 100) + '%';
  });
  fetch('music.json').then(r => r.json()).then(j => {
    list = (Array.isArray(j) ? j : j.list || []).filter(x => x && x.src);
    if (!list.length) setInfo('♪ 还没有歌', '把 mp3 放进 music/ 并填 music.json', '');
    else setInfo(list[0].title, list[0].artist || '点 ▶ 开始', list[0].cover);
  }).catch(() => setInfo('♪ 小窝 BGM', 'music.json 未找到（本地请用 http.server）', ''));
}

/* ---------- 5. 一言 ---------- */
const FALLBACK = ['慢慢来，比较快。 🌷','愿你的每个小想法都有地方安放。 ✨','今天的风也很温柔。 🫧'];
function initHitokoto() {
  const el = $('#hitokoto'); if (!el) return;
  const put = (txt, from) => { el.innerHTML = `「${esc(txt)}」 ${from ? `<b>—— ${esc(from)}</b>` : ''}`; };
  fetch(CFG.hitokoto).then(r => r.json()).then(j => put(j.hitokoto || j.text || j.data, j.from || j.from_who || ''))
    .catch(() => put(FALLBACK[Math.floor(Math.random() * FALLBACK.length)], '小窝留言'));
  el.style.cursor = 'pointer'; el.title = '点一下换一句';
  el.addEventListener('click', () => initHitokoto());
}

/* ---------- 6. 文章索引（自动发现 blogs/ 下所有 .md） ---------- */
function parseFM(raw) {
  let fm = {}, body = raw;
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  if (m) {
    m[1].split('\n').forEach(line => {
      const i = line.indexOf(':'); if (i < 1) return;
      let k = line.slice(0, i).trim(), v = line.slice(i + 1).trim();
      if (v.startsWith('[') && v.endsWith(']'))
        v = v.slice(1, -1).split(',').map(s => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
      else v = v.replace(/^['"]|['"]$/g, '');
      fm[k] = v;
    });
    body = raw.slice(m[0].length);
  }
  return { fm, body };
}
function plain(body) { return body.replace(/[#>*`_\-\[\]()!|]/g, '').replace(/\s+/g, ' ').trim(); }
async function loadPosts() {
  let files = new Set();
  // ① 本地清单（newpost.py 自动维护，最稳）
  try {
    const r = await fetch('blogs/manifest.json'); if (r.ok) {
      const j = await r.json();
      (Array.isArray(j) ? j : j.files || []).forEach(f => files.add(typeof f === 'string' ? f : f.file));
    }
  } catch (e) {}
  // ② GitHub API 自动补：新增 md 就算忘跑脚本也会被看见
  try {
    const r = await fetch(`https://api.github.com/repos/${CFG.owner}/${CFG.repo}/contents/blogs`);
    if (r.ok) (await r.json()).forEach(f => { if (f.name && f.name.endsWith('.md')) files.add('blogs/' + f.name); });
  } catch (e) {}
  // ③ 逐篇读原文解析元信息
  const posts = await Promise.all([...files].map(async f => {
    try {
      const raw = await (await fetch(f)).text();
      const { fm, body } = parseFM(raw);
      const tags = Array.isArray(fm.tags) ? fm.tags : (fm.tags ? String(fm.tags).split(/[,，]/).map(s => s.trim()) : []);
      const h = body.match(/^#\s+(.+)$/m);
      return {
        file: f,
        title: fm.title || (h ? h[1].trim() : f.split('/').pop().replace('.md', '')),
        date: fm.date || (f.match(/\d{4}-\d{2}-\d{2}/) || ['2026-01-01'])[0],
        tags, summary: fm.summary || plain(body).slice(0, 90) + '…',
        words: plain(body).length, body
      };
    } catch (e) { return null; }
  }));
  return posts.filter(Boolean).sort((a, b) => b.date.localeCompare(a.date));
}

/* ---------- 7. Markdown 渲染（marked + 离线兜底） ---------- */
function renderMD(src) {
  if (window.marked) return marked.parse(src);
  const e = esc(src);
  return e.split(/\n{2,}/).map(b => {
    if (/^#{1,3}\s/.test(b)) { const n = (b.match(/^#+/) || [''])[0].length; return `<h${n}>${b.replace(/^#+\s/,'')}</h${n}>`; }
    if (/^&gt;\s/.test(b)) return `<blockquote>${b.replace(/^&gt;\s?/gm,'')}</blockquote>`;
    if (/^```/.test(b)) return `<pre><code>${b.replace(/^```\w*\n?|```$/g,'')}</code></pre>`;
    if (/^[-*]\s/m.test(b)) return `<ul>${b.replace(/^[-*]\s?/gm, m => '<li>').replace(/<\/li>(?![\s\S]*<li>)/,'</li>')}</ul>`;
    return `<p>${b.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>').replace(/\[(.+?)\]\((.+?)\)/g,'<a href="$2">$1</a>').replace(/\n/g,'<br>')}</p>`;
  }).join('');
}

/* ---------- 8. 首页 ---------- */
async function renderHome() {
  const box = $('#postlist'); if (!box) return;
  let posts = await loadPosts();
  let tag = '', q = '';
  const tags = [...new Set(posts.flatMap(p => p.tags))];
  const words = posts.reduce((s, p) => s + p.words, 0);

  // 统计区
  $('#stPosts').textContent = posts.length;
  $('#stWords').textContent = words > 9999 ? (words / 10000).toFixed(1) + 'w' : words;
  $('#stTags').textContent = tags.length;
  $('#stLast').textContent = posts[0] ? posts[0].date.slice(5) : '—';

  // 标签云
  $('#tagcloud').innerHTML = `<button class="tag on" data-t="">🏷 全部</button>` +
    tags.map(t => `<button class="tag" data-t="${esc(t)}"># ${esc(t)}</button>`).join('');
  $$('#tagcloud .tag').forEach(b => b.addEventListener('click', () => {
    $$('#tagcloud .tag').forEach(x => x.classList.remove('on')); b.classList.add('on');
    tag = b.dataset.t; draw();
  }));

  const hl = s => { s = esc(s); if (!q) return s;
    return s.replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), m => `<mark>${m}</mark>`); };
  function draw() {
    const kw = q.toLowerCase();
    const arr = posts.filter(p =>
      (!tag || p.tags.includes(tag)) &&
      (!kw || (p.title + p.summary + p.tags.join(' ') + plain(p.body)).toLowerCase().includes(kw)));
    $('#count').textContent = `共 ${arr.length} 篇`;
    box.innerHTML = arr.length ? arr.map(p => `
      <article class="post glass">
        <div class="meta"><span>📅 ${esc(p.date)}</span><span>✍️ ${p.words} 字</span></div>
        <h3><a href="post.html?p=${encodeURIComponent(p.file)}">${hl(p.title)}</a></h3>
        <p class="sum">${hl(p.summary)}</p>
        <div class="foot">${p.tags.map(t => `<span class="chip"># ${esc(t)}</span>`).join('')}
          <span class="read">约 ${Math.max(1, Math.ceil(p.words / 300))} min →</span></div>
      </article>`).join('') : `<div class="empty glass">🫧 没有找到相关文章，换个词试试～</div>`;
  }
  $('#search')?.addEventListener('input', e => { q = e.target.value.trim(); draw(); });
  $('#search')?.addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; q = ''; draw(); } });
  draw();
}

/* ---------- 9. 文章页 ---------- */
async function renderPost() {
  const host = $('#article'); if (!host) return;
  const f = new URLSearchParams(location.search).get('p') || '';
  if (!/^blogs\/[^/]+\.md$/.test(f)) { host.innerHTML = `<div class="empty glass">文章地址不太对呀 🫧</div>`; return; }
  try {
    const raw = await (await fetch(f)).text();
    const { fm, body } = parseFM(raw);
    const tags = Array.isArray(fm.tags) ? fm.tags : (fm.tags ? String(fm.tags).split(/[,，]/).map(s => s.trim()) : []);
    const title = fm.title || (body.match(/^#\s+(.+)$/m) || [])[1] || '未命名';
    document.title = title + ' · Hachimi-C';
    host.innerHTML = `
      <div class="meta">📅 ${esc(fm.date || '')} &nbsp;·&nbsp; ${tags.map(t => `<span class="chip"># ${esc(t)}</span>`).join(' ')} &nbsp;·&nbsp; ✍️ ${plain(body).length} 字</div>
      <h1>${esc(title)}</h1><hr>
      <div class="md">${renderMD(body)}</div>`;
  } catch (e) { host.innerHTML = `<div class="empty glass">这篇文章还在路上… 🫧</div>`; }
  mountComments();
}

/* ---------- 10. 评论（utterances / giscus，基于 GitHub，无需后端） ---------- */
function mountComments() {
  const box = $('#comments'); if (!box || CFG.comment === 'off') return;
  const dark = document.documentElement.dataset.theme === 'dark';
  if (CFG.comment === 'giscus') {
    const s = document.createElement('script');
    s.src = 'https://giscus.app/client.js'; s.async = true; s.crossOrigin = 'anonymous';
    Object.entries({
      'data-repo': `${CFG.owner}/${CFG.repo}`, 'data-repo-id': CFG.giscusRepoId,
      'data-category': 'Announcements', 'data-category-id': CFG.giscusCategoryId,
      'data-mapping': 'pathname', 'data-theme': dark ? 'dark' : 'light', 'data-lang': 'zh-CN'
    }).forEach(([k, v]) => s.setAttribute(k, v));
    box.appendChild(s);
  } else {
    const s = document.createElement('script');
    s.src = 'https://utteranc.es/client.js'; s.async = true; s.crossOrigin = 'anonymous';
    Object.entries({
      repo: `${CFG.owner}/${CFG.repo}`, 'issue-term': 'pathname',
      theme: dark ? 'github-dark' : 'github-light', label: '💬'
    }).forEach(([k, v]) => s.setAttribute(k, v));
    box.appendChild(s);
  }
}

/* ---------- 11. 回到顶部 / 访客统计 ---------- */
function mountMisc() {
  document.body.insertAdjacentHTML('beforeend', `<button class="iconbtn glass" id="totop" title="回到顶部">↑</button>`);
  const b = $('#totop');
  addEventListener('scroll', () => b.classList.toggle('show', scrollY > 420), { passive: true });
  b.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
  // 不蒜子访客（挂了就自动隐藏，不影响其它功能）
  const pv = $('#busuanzi_value_site_pv'), uv = $('#busuanzi_value_site_uv');
  if (pv || uv) {
    const s = document.createElement('script'); s.async = true;
    s.src = '//busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js';
    s.onerror = () => { [pv, uv].forEach(x => x && (x.textContent = '—')); };
    document.body.appendChild(s);
  }
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  initTheme(); initClickFX(); mountWaifu(); mountPlayer();
  initHitokoto(); mountMisc(); renderHome(); renderPost();
});
