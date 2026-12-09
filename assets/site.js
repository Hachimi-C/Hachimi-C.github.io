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
  applyTheme(localStorage.getItem('hb-theme') || 'sys');
  mq.addEventListener('change', () => { if ((localStorage.getItem('hb-theme') || 'sys') === 'sys') applyTheme('sys'); });
  // 委托到 document：#view 换页后按钮仍是新元素，不会丢监听
  document.addEventListener('click', e => {
    if (!e.target.closest('#themeBtn')) return;
    let t = localStorage.getItem('hb-theme') || 'sys';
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

/* ---------- 3. 右下角自定义萌妹（无任何预制立绘） ---------- */
// 动作、贴图、台词、行为全部写在 assets/waifu/waifu.json
const WAIFU_DEFAULT = {
  idle: 'assets/waifu/idle.gif',
  actions: [
    { name: 'blink', img: 'assets/waifu/blink.gif', duration: 1200,
      lines: ['诶？被你看到啦 👀', '眨眨眼～ ✨'] },
    { name: 'happy', img: 'assets/waifu/happy.gif', duration: 2200,
      lines: ['嘿嘿～被你戳到啦 🌷', '噗嗤，好开心！ ✨', '呀，今天运气真好 💗'] },
    { name: 'wave', img: 'assets/waifu/wave.gif', duration: 2200,
      lines: ['嗨嗨～欢迎来玩！ 👋', '你来啦！今天过得怎么样？ ✨', '哈喽哈喽～这边这边 🐾'] },
    { name: 'shy', img: 'assets/waifu/shy.gif', duration: 2800,
      lines: ['别、别一直盯着看啦… 💗', '呜…有点不好意思 🫣', '只可以看一下下哦！'] }
  ],
  pokeActions: ['happy', 'wave'],   // 点一下在这里随机抽：笑 / 挥手招呼
  idleLines: ['欢迎来到小窝～ 🌷', '今天也要元气满满哦！ ✨', '要一起听首歌吗？ 🎵',
              '新文章写好记得 push 上来呀～', 'Stay curious, stay cozy. 🫧'],
  comboShy: 3,                      // 连点几下会害羞
  autoBlink: { min: 4200, max: 9500 },  // 静息时每隔多久随机眨一次眼
  bubbleMs: 3200
};
function mountWaifu() {
  // 不提供任何内置立绘：只有 waifu.json 里的 GIF 真实存在时才出现在右下角
  document.getElementById('persistent').insertAdjacentHTML('beforeend', `
  <div id="waifu" style="display:none">
    <div class="bubble" id="wbubble"></div>
    <img class="girl" id="wgirl" alt="waifu">
  </div>`);

  const w = $('#waifu'), bub = $('#wbubble');
  let timer, backTimer, comboTimer, blinkTimer;
  let cfg = null, combo = 0, busy = false;
  const pick = a => (a && a.length) ? a[Math.floor(Math.random() * a.length)] : '';
  const idle = () => pick((cfg && cfg.idleLines) || WAIFU_DEFAULT.idleLines);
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
    if (!g || !u) return;
    const back = cfg && cfg.idle;
    g.onerror = () => { if (back) g.src = bust(back); g.onerror = null; };
    g.src = bust(u);
  };

  // 播放一个动作：切 GIF + 弹台词气泡 + CSS 反馈，结束后回静息
  // silent = true 时只动不说话（用于自动眨眼，免得一直弹气泡）
  function act(a, silent) {
    if (!a) return;
    clearTimeout(backTimer); clearTimeout(blinkTimer);
    busy = true;
    w.dataset.act = a.name || 'happy';
    w.removeAttribute('data-idle');
    if (a.img && a._ok !== false) setImg(a.img);
    if (!silent) say(pick(a.lines) || idle());
    backTimer = setTimeout(() => {
      w.dataset.act = ''; w.dataset.idle = '1'; busy = false;
      if (cfg && cfg.idle) setImg(cfg.idle);
      scheduleBlink();
    }, a.duration || 1600);
  }
  // 静息时「时不时眨眼」：随机间隔自动切一次眨眼图，不出声
  function scheduleBlink() {
    clearTimeout(blinkTimer);
    const b = (cfg && cfg.autoBlink) || WAIFU_DEFAULT.autoBlink;
    const wait = b.min + Math.random() * Math.max(0, b.max - b.min);
    blinkTimer = setTimeout(() => {
      if (!busy && !document.hidden) {
        const blink = (cfg && cfg.actions || []).find(a => a.name === 'blink');
        act(blink || { name: 'blink', duration: 900 }, true);
      } else scheduleBlink();
    }, wait);
  }
  function onPoke() {
    combo++; clearTimeout(comboTimer); comboTimer = setTimeout(() => combo = 0, 1800);
    const list = (cfg && cfg.actions) || [];
    // 连点达到阈值 → 必定害羞 + 羞涩气泡
    const shy = list.find(a => a.name === 'shy');
    if (shy && combo >= (cfg && cfg.comboShy || 3)) { combo = 0; act(shy); return; }
    // 碰一下：在「笑」与「挥手招呼」里随机挑一个，带对应台词气泡
    const names = (cfg && cfg.pokeActions) || WAIFU_DEFAULT.pokeActions;
    let pool = list.filter(a => names.includes(a.name));
    if (!pool.length) pool = list.filter(a => a.name !== 'blink' && a.name !== 'shy');
    if (pool.length) { act(pool[Math.floor(Math.random() * pool.length)]); return; }
    // 一张动作图都没配：只弹气泡 + 轻晃
    clearTimeout(backTimer); w.dataset.act = 'happy'; w.removeAttribute('data-idle');
    say(idle());
    backTimer = setTimeout(() => { w.dataset.act = ''; w.dataset.idle = '1'; }, 600);
  }

  // 交互只靠「碰一下立绘」，右下角不再有任何按钮
  w.dataset.idle = '1';
  w.addEventListener('click', e => { if (e.target.closest('#wgirl')) onPoke(); });

  // 只认 waifu.json + 自己上传的 GIF：没有预制立绘、没有占位小人
  (async () => {
    try {
      const r = await fetch('assets/waifu/waifu.json');
      if (!r.ok) return;
      cfg = Object.assign({}, WAIFU_DEFAULT, await r.json());
      if (!cfg.idle || !(await probe(cfg.idle))) return;  // 没传图 → 右下角保持空白
      // 预检每个动作贴图，缺图就只靠 CSS 演，不会出现裂图
      cfg.actions = await Promise.all((cfg.actions || []).map(async a =>
        Object.assign({}, a, { _ok: a.img ? await probe(a.img) : false })));
      $('#wgirl').src = bust(cfg.idle);
      w.style.display = '';                              // 图到位才现身
      setTimeout(() => say(pick(cfg.idleLines) || idle()), 1600);
      scheduleBlink();
    } catch (e) {}
  })();
}

/* ---------- 4. 音乐播放器（常驻，不随 #view 替换，切页不断歌） ---------- */
const MODES = [
  { id: 'order',   ico: '🔁', label: '顺序播放' },
  { id: 'loop',    ico: '🔂', label: '单曲循环' },
  { id: 'shuffle', ico: '🔀', label: '随机播放' }
];
function mountPlayer() {
  document.getElementById('persistent').insertAdjacentHTML('beforeend', `
  <div class="glass" id="player">
    <button class="fold" id="pFold" title="收起/展开">◀</button>
    <div class="cover" id="pCover"></div>
    <div class="info">
      <div class="t" id="pTitle"><span>♪ 小窝 BGM</span></div>
      <div class="a" id="pArtist"><span>读取 music.json…</span></div>
      <div class="bar"><i id="pBar"></i></div>
    </div>
    <div class="ctrl">
      <button id="pMode" title="播放模式">🔁</button>
      <button id="pPrev" title="上一首">⏮</button>
      <button id="pPlay" title="播放/暂停">▶</button>
      <button id="pNext" title="下一首">⏭</button>
    </div>
  </div>`);

  const audio = new Audio(); audio.preload = 'metadata';
  const KEY = 'hb-player-state';
  let list = [], cur = 0, folded = false, mode = 'order', restored = false;
  try { mode = localStorage.getItem(KEY + '-mode') || 'order'; } catch (e) {}
  if (!MODES.some(m => m.id === mode)) mode = 'order';

  const paintMode = () => {
    const m = MODES.find(x => x.id === mode) || MODES[0];
    const b = $('#pMode');
    b.textContent = m.ico; b.title = m.label + '（点击切换）';
    b.classList.toggle('on', mode !== 'order');
  };
  // 文案完整保存在 title，过长时自动跑马灯，不再被硬截断
  const setLine = (id, txt) => {
    const box = $(id); if (!box) return;
    box.innerHTML = `<span>${esc(txt)}</span>`; box.title = txt;
    box.classList.remove('rolling'); box.style.removeProperty('--shift');
    setTimeout(() => { const sp = box.firstElementChild; if (!sp) return;
      const over = sp.scrollWidth - box.clientWidth;
      if (over > 4) { box.style.setProperty('--shift', over + 'px'); box.classList.add('rolling'); }
    }, 60);
  };
  const setInfo = (t, a, cover) => {
    setLine('#pTitle', t); setLine('#pArtist', a);
    $('#pCover').style.background = cover ? `url("${cover}") center/cover` : 'linear-gradient(135deg,var(--accent),var(--accent2))';
  };
  const nextIndex = dir => {
    if (!list.length) return 0;
    if (mode === 'shuffle' && list.length > 1) {
      let n; do { n = Math.floor(Math.random() * list.length); } while (n === cur);
      return n;
    }
    return (cur + dir + list.length) % list.length;
  };
  const save = () => { try {
    localStorage.setItem(KEY, JSON.stringify({ i: cur, t: audio.currentTime || 0, playing: !audio.paused }));
  } catch (e) {} };
  const play = (seek) => { if (!list.length) return;
    const it = list[cur];
    if (audio.src !== new URL(it.src, location.href).href) audio.src = it.src;
    setInfo(it.title, it.artist || 'Hachimi-C', it.cover);
    if (typeof seek === 'number' && seek > 0) {
      const go = () => { try { audio.currentTime = seek; } catch (e) {} audio.removeEventListener('loadedmetadata', go); };
      audio.addEventListener('loadedmetadata', go);
    }
    audio.play().then(() => { $('#pPlay').textContent = '⏸'; $('#player').classList.add('playing'); })
      .catch(() => { setLine('#pArtist', '点 ▶ 继续播放'); $('#pPlay').textContent = '▶'; });
    save();
  };
  const toggle = () => { if (!list.length) return;
    if (audio.paused) { audio.src ? audio.play().catch(() => play()) : play(); } else audio.pause(); };

  $('#pPlay').addEventListener('click', toggle);
  $('#pNext').addEventListener('click', () => { cur = nextIndex(1); play(); });
  $('#pPrev').addEventListener('click', () => { cur = nextIndex(-1); play(); });
  $('#pMode').addEventListener('click', () => {
    mode = MODES[(MODES.findIndex(m => m.id === mode) + 1) % MODES.length].id;
    try { localStorage.setItem(KEY + '-mode', mode); } catch (e) {}
    paintMode();
    const m = MODES.find(x => x.id === mode);
    const a = $('#pArtist'); a.title = m.label; // 轻量提示，不打断播放
    $('#pMode').animate?.([{ transform: 'scale(.7) rotate(-30deg)' },
      { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], 320);
  });
  $('#pFold').addEventListener('click', () => { folded = !folded;
    $('#player').classList.toggle('mini', folded); $('#pFold').textContent = folded ? '▶' : '◀'; });
  audio.addEventListener('play',  () => { $('#pPlay').textContent = '⏸'; $('#player').classList.add('playing'); });
  audio.addEventListener('pause', () => { $('#pPlay').textContent = '▶'; $('#player').classList.remove('playing'); save(); });
  audio.addEventListener('ended', () => {
    if (mode === 'loop') { audio.currentTime = 0; audio.play().catch(() => {}); }
    else { cur = nextIndex(1); play(); }
  });
  let tick = 0;
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) $('#pBar').style.width = (audio.currentTime / audio.duration * 100) + '%';
    if (++tick % 8 === 0) save();
  });
  // 真·刷新页面时恢复上次进度（站内切页不会走到这里，歌一直在响）
  window.addEventListener('pagehide', save);
  paintMode();

  fetch('music.json').then(r => r.json()).then(j => {
    list = (Array.isArray(j) ? j : j.list || []).filter(x => x && x.src);
    if (!list.length) { setInfo('♪ 还没有歌', '把 mp3 放进 music/ 并填 music.json', ''); return; }
    let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (st && Number.isInteger(st.i) && st.i >= 0 && st.i < list.length) { cur = st.i; restored = true; }
    const it = list[cur];
    setInfo(it.title, it.artist || '点 ▶ 开始', it.cover);
    if (restored && st && st.playing) play(st.t || 0);      // 真刷新也尽量接着响
    else if (restored && st && st.t > 0) setLine('#pArtist', (it.artist || 'Hachimi-C') + ' · 点 ▶ 接着听');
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
  el.onclick = () => initHitokoto();   // 覆盖式绑定，路由换页后不会越叠越多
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
const isHTML = s => /^\s*(?:<!doctype|<html|<\?xml|<!--[\s\S]*?<html)/i.test(s);
/* GitHub Pages 默认用 Jekyll 把 .md 转成 HTML，甚至对 .md 路径返回 404 页面，
   这时 fetch 到的会是 HTML 而不是 Markdown，列表就会显示 <!DOCTYPE html> 乱码。
   这里逐层回退到 GitHub 原始文件 / CDN，拿到真正的 .md 源码。 */
async function fetchPostRaw(f) {
  const urls = [f,
    `https://raw.githubusercontent.com/${CFG.owner}/${CFG.repo}/main/${f}`,
    `https://raw.githubusercontent.com/${CFG.owner}/${CFG.repo}/master/${f}`,
    `https://cdn.jsdelivr.net/gh/${CFG.owner}/${CFG.repo}@main/${f}`];
  for (const u of urls) {
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      const t = await r.text();
      if (!isHTML(t) && /^---|^#\s|^\w/m.test(t)) return t; // 是真正的 Markdown
    } catch (e) {}
  }
  return null;
}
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
      const raw = await fetchPostRaw(f);
      if (!raw) return null;                       // 抓不到真 md 就不显示乱码卡片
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
      </article>`).join('') : (posts.length
        ? `<div class="empty glass">🫧 没有找到相关文章，换个词试试～</div>`
        : `<div class="empty glass">🫧 还没读到文章～<br>请确认 <code>blogs/</code> 和里面的 <code>.md</code> 已一起 push，<br>并且仓库根目录有 <code>.nojekyll</code> 这个空文件 🌷</div>`);
  }
  $('#search')?.addEventListener('input', e => { q = e.target.value.trim(); draw(); });
  $('#search')?.addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; q = ''; draw(); } });
  if (location.hash === '#searchbar') setTimeout(() => $('#search')?.focus(), 350);
  draw();
}

/* ---------- 9. 文章页 ---------- */
async function renderPost() {
  const host = $('#article'); if (!host) return;
  const f = new URLSearchParams(location.search).get('p') || '';
  if (!/^blogs\/[^/]+\.md$/.test(f)) { host.innerHTML = `<div class="empty glass">文章地址不太对呀 🫧</div>`; return; }
  try {
    const raw = await fetchPostRaw(f);
    if (!raw) throw new Error('no markdown');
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
  // SPA 换页时清掉上一次留下的脚本/iframe，只保留标题与提示
  $$('script, iframe, .utterances, .giscus', box).forEach(n => n.remove());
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

/* ---------- 11. 可展开侧边栏（顶栏只留一行 + 汉堡按钮） ---------- */
function mountDrawer() {
  const links = [
    { ico: '🏠', txt: '首页',       href: 'index.html' },
    { ico: '📖', txt: '文章索引',   href: 'index.html#posts' },
    { ico: '📊', txt: '统计',       href: 'index.html#stats' },
    { ico: '🔍', txt: '搜索文章',   href: 'index.html#searchbar' },
    { ico: '🐙', txt: 'GitHub',     href: `https://github.com/${CFG.owner}`, out: true },
    { ico: '💬', txt: '留言 / 评论', href: 'index.html#posts' }
  ];
  document.getElementById('persistent').insertAdjacentHTML('beforeend', `
  <div id="drawerMask"></div>
  <aside id="drawer" aria-label="侧边导航">
    <div class="dhead">
      <button class="dclose" id="dClose" aria-label="关闭侧边栏">✕</button>
      <img class="dava" src="avatar.png" alt="avatar"
           onerror="this.outerHTML='<div class=&quot;dava&quot; style=&quot;display:grid;place-items:center;font-size:34px&quot;>🌷</div>'">
      <div class="dname">Hachimi-C</div>
      <div class="dbio">🫧 一个会发光的小窝 · stay cozy</div>
    </div>
    <nav class="dnav">
      ${links.map(l => `<a href="${l.href}"${l.out ? ' target="_blank" rel="noopener"' : ''}>
        <span class="ico">${l.ico}</span><span>${l.txt}</span><span class="arrow">→</span></a>`).join('')}
    </nav>
    <div class="dfoot">🌷 made with 💗 ☕ &amp; a lot of blur<br>右滑叫出我 · 左滑 / 点空白 / Esc 收起</div>
  </aside>`);

  const d = $('#drawer'), mask = $('#drawerMask');
  const setOpen = on => {
    d.classList.toggle('on', on); mask.classList.toggle('on', on);
    document.body.classList.toggle('drawer-open', on);
    const btn = $('#menuBtn');   // #view 会被替换，每次重新取
    if (btn) { btn.setAttribute('aria-expanded', String(on)); btn.textContent = on ? '✕' : '☰'; }
  };
  // 委托到 document，汉堡按钮换页后依然生效
  document.addEventListener('click', e => {
    if (e.target.closest('#menuBtn')) setOpen(!d.classList.contains('on'));
  });
  mask.addEventListener('click', () => setOpen(false));
  $('#dClose').addEventListener('click', () => setOpen(false));
  $$('#drawer .dnav a').forEach(a => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });

  // 右滑展开侧栏 / 左滑收起（手机友好，竖滑不会误触）
  let sx = 0, sy = 0, st = 0;
  document.addEventListener('touchstart', e => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
  }, { passive: true });
  document.addEventListener('touchend', e => {
    const t = e.changedTouches[0];
    const dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 700) return;
    if (dx > 80 && Math.abs(dx) > Math.abs(dy) * 1.6) setOpen(true);
    else if (dx < -60 && Math.abs(dx) > Math.abs(dy) * 1.4 && d.classList.contains('on')) setOpen(false);
  }, { passive: true });
}

/* ---------- 12. 回到顶部 / 访客统计 ---------- */
function mountMisc() {
  document.getElementById('persistent').insertAdjacentHTML('beforeend',
    `<button class="iconbtn glass" id="totop" title="回到顶部">↑</button>`);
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

/* ---------- 13. 站内无刷新路由：切页只换 #view，播放器/萌妹保持在 #persistent ---------- */
function initView(fromNav) {
  initHitokoto();
  renderHome();
  renderPost();
  if (fromNav) {
    $('#totop')?.classList.remove('show');
    scrollTo(0, 0);
  }
}
function initRouter() {
  const samePageHash = u => u.pathname === location.pathname && u.search === location.search;
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]'); if (!a) return;
    if (a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    const raw = a.getAttribute('href');
    if (!raw || raw.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
    const u = new URL(raw, location.href);
    if (u.origin !== location.origin) return;
    if (!/\.html($|\?)/i.test(u.pathname)) return;
    if (samePageHash(u) && !u.hash) return;            // 同一个页面，无需换
    if (samePageHash(u) && u.hash) return;             // 同页锚点交给浏览器原生滚动
    e.preventDefault();
    navigate(u.href, true);
  });
  addEventListener('popstate', () => navigate(location.href, false));
}
async function navigate(url, push) {
  const u = new URL(url, location.href);
  if (push) history.pushState({}, '', u.href);
  try {
    const r = await fetch(u.href, { cache: 'no-store' });
    if (!r.ok) throw new Error('http ' + r.status);
    const doc = new DOMParser().parseFromString(await r.text(), 'text/html');
    const ov = $('#view'); if (!ov || !doc.body) throw new Error('no view');
    // 兼容两种写法：HTML 里自带 #view 就取它，否则取整个 body（无需改动你的 HTML）
    const nv = doc.querySelector('#view');
    document.title = doc.title;
    ov.innerHTML = nv ? nv.innerHTML : doc.body.innerHTML;
    initView(true);
    if (u.hash) setTimeout(() => {
      try { document.querySelector(u.hash)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      catch (e) {}
    }, 160);
  } catch (err) {
    location.href = u.href;   // 兜底：拿不到就老老实实整页跳转
  }
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // 自动把当前页面内容包进 #view（所以 index.html / post.html 不用改一行）
  let view = $('#view');
  if (!view) {
    view = document.createElement('div'); view.id = 'view';
    while (document.body.firstChild) view.appendChild(document.body.firstChild);
    document.body.appendChild(view);
  }
  // 常驻层：播放器、萌妹、抽屉、回到顶部都挂这里，换页不会被替换掉
  const p = document.createElement('div'); p.id = 'persistent';
  document.body.appendChild(p);

  initTheme(); initClickFX(); initRouter();
  mountDrawer(); mountWaifu(); mountPlayer(); mountMisc();
  initView();          // 按当前页面渲染首页或文章页
});
