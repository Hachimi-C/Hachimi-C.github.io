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

/* ---------- 3. 右下角看板娘：Live2D Widget · Shizuku ---------- */
/* xiazeyu/live2d-widget.js 3.1.4 + live2d-widget-model-shizuku 1.0.5
   默认零上传（CDN 自动加载）；把 assets/live2d/ 整套传上去则优先本地，国内更快。 */
const L2D_CFG = {
  scripts: [
    'assets/live2d/L2Dwidget.min.js',
    'https://cdn.jsdelivr.net/npm/live2d-widget@3.1.4/lib/L2Dwidget.min.js',
    'https://unpkg.com/live2d-widget@3.1.4/lib/L2Dwidget.min.js'
  ],
  models: [
    'assets/live2d/shizuku/shizuku.model.json',
    'https://cdn.jsdelivr.net/npm/live2d-widget-model-shizuku@1.0.5/assets/shizuku.model.json',
    'https://unpkg.com/live2d-widget-model-shizuku@1.0.5/assets/shizuku.model.json'
  ],
  width: 150, height: 300,
  modelSound: false   // Shizuku 自带点击语音会和 BGM 打架，默认静音
};
// 台词沿用你自定义的句子，也可在 assets/waifu/waifu.json 里改
const L2D_TALK_DEFAULT = {
  idleLines: ['欢迎光临～ ', '今天也要元气满满哦！', '要一起听首歌吗？', '嘤嘤嘤～ ', 'Stay curious, stay cozy. '],
  pokeLines: ['你干嘛～哎呦~ ', '哈哈！好开心！', '呀，今天运气真好~ ',
              '嗨～欢迎来玩！ ', '你来啦！今天过得怎么样？', '哈喽哈喽～',
              '诶？被你看到啦… ', '眨眨眼～ '],
  shyLines: ['别、别一直盯着看啦… ', '呜…有点不好意思… ', '只可以看一下哦~ '],
  comboShy: 3,
  bubbleMs: 3200
};

const l2dPick = a => (a && a.length) ? a[Math.floor(Math.random() * a.length)] : '';
function l2dLoadScript(url) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = url; s.async = true;
    s.onload = () => res(true); s.onerror = () => rej(new Error(url));
    document.head.appendChild(s);
  });
}
async function l2dGetScript() {
  // 本地目录必须同时有主脚本和 chunk（L2Dwidget.0.min.js），否则跳过走 CDN
  const [local, ...cdns] = L2D_CFG.scripts;
  try {
    const dir = local.slice(0, local.lastIndexOf('/') + 1);
    const h = await fetch(dir + 'L2Dwidget.0.min.js', { method: 'HEAD' });
    if (h.ok) {
      await l2dLoadScript(local);
      if (window.L2Dwidget && typeof window.L2Dwidget.init === 'function') return true;
    }
  } catch (e) {}
  for (const u of cdns) {
    try {
      await l2dLoadScript(u);
      if (window.L2Dwidget && typeof window.L2Dwidget.init === 'function') return true;
    } catch (e) {}
  }
  return false;
}
async function l2dGetModel() {
  for (const u of L2D_CFG.models) {
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      const j = await r.json();
      if (j && j.type === 'Live2D Model Setting' && j.model) return u;
    } catch (e) {}
  }
  return null;
}
async function l2dGetTalk() {
  const t = Object.assign({}, L2D_TALK_DEFAULT);
  try {
    const r = await fetch('assets/waifu/waifu.json');
    if (r.ok) {
      const j = await r.json();
      ['idleLines', 'pokeLines', 'shyLines', 'comboShy', 'bubbleMs']
        .forEach(k => { if (j[k] !== undefined) t[k] = j[k]; });
    }
  } catch (e) {}
  return t;
}
function l2dMuteModelSound() {
  if (L2D_CFG.modelSound || window.__hbL2DMuted) return;
  window.__hbL2DMuted = true;
  const orig = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (...args) {
    // 模型音效路径带 /snd/；音乐播放器的 src 不带，正常放行
    if (/\/snd\//.test(this.src || '')) return Promise.resolve();
    return orig.apply(this, args);
  };
}
function mountWaifu() {
  // 气泡挂在常驻层，SPA 换页不会被替换掉
  document.getElementById('persistent').insertAdjacentHTML('beforeend',
    `<div id="wbubble" aria-live="polite"></div>`);
  const bub = $('#wbubble');
  let timer, comboTimer, combo = 0, shyUntil = 0, talk = L2D_TALK_DEFAULT;

  const say = (txt, ms, shy) => {
    if (!txt) return;
    bub.textContent = txt;
    bub.classList.toggle('shy', !!shy);
    bub.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => bub.classList.remove('show'), ms || talk.bubbleMs || 3200);
  };
  // widget 在 window 上派发 tap，按坐标判断只响应「点到她身上」
  function onTap(e) {
    const cv = $('#live2dcanvas'); if (!cv) return;
    const x = e.clientX ?? (e.touches && e.touches[0] && e.touches[0].clientX);
    const y = e.clientY ?? (e.touches && e.touches[0] && e.touches[0].clientY);
    if (x == null || y == null) return;
    const r = cv.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return;
    // 害羞期间锁一下：连点第 3 下之后别被第 4 下的普通台词盖掉
    if (Date.now() < shyUntil) {
      clearTimeout(timer);
      timer = setTimeout(() => bub.classList.remove('show'), talk.bubbleMs || 3200);
      return;
    }
    combo++; clearTimeout(comboTimer);
    comboTimer = setTimeout(() => combo = 0, 1800);
    if (combo >= (talk.comboShy || 3)) {
      combo = 0; shyUntil = Date.now() + (talk.bubbleMs || 3200);
      say(l2dPick(talk.shyLines), undefined, true);
    } else say(l2dPick(talk.pokeLines));
  }

  (async () => {
    talk = await l2dGetTalk();
    if (!await l2dGetScript()) return;      // 脚本全挂 → 右下角保持干净，不报错
    const model = await l2dGetModel();
    if (!model) return;
    l2dMuteModelSound();
    window.L2Dwidget.init({
      model:  { jsonPath: model, scale: 1 },
      display:{ superSample: 2, width: L2D_CFG.width, height: L2D_CFG.height,
                position: 'right', hOffset: 0, vOffset: 0 },
      mobile: { show: true, scale: 1, motion: true },
      name:   { canvas: 'live2dcanvas', div: 'live2d-widget' },
      react:  { opacity: 1 },
      dialog: { enable: false }             // 用站点自己的磨砂气泡，不用默认米黄框
    });
    if (window.L2Dwidget.on) window.L2Dwidget.on('tap', onTap);
    setTimeout(() => say(l2dPick(talk.idleLines)), 1800);
    setInterval(() => {
      if (!document.hidden && Math.random() < .3) say(l2dPick(talk.idleLines));
    }, 18000);
  })();
}


/* ---------- 4. 音乐播放器（常驻，不随 #view 替换，切页不断歌） ---------- */
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|wav|flac|webm|opus)$/i;
const prettyName = n => String(n).replace(AUDIO_EXT, '')
  .replace(/^\d+[\s._-]+/, '').replace(/[_-]+/g, ' ').trim() || String(n);
const normSrc = s => String(s || '').replace(/^\.\//, '').replace(/^\/+/, '').toLowerCase();

/* 歌单三通道合并（按优先级）：
   ① music.json 手写（可指定歌名/歌手/封面）
   ② music/manifest.json 可选清单（私有仓库或断网时用）
   ③ GitHub API 自动扫描 music/ 目录 —— 只把 mp3 丢进去也能进歌单 🌷
   三者按 src 去重；手写条目优先，自动条目的歌名由文件名生成。 */
async function loadPlaylist() {
  const out = [];
  const push = x => { if (x && x.src && !out.some(o => normSrc(o.src) === normSrc(x.src))) out.push(x); };
  try {
    const r = await fetch('music.json');
    if (r.ok) {
      const j = await r.json();
      const arr = Array.isArray(j) ? j : (j.list || j.songs || j.tracks || []);
      arr.forEach(x => push({ title: x.title || prettyName(String(x.src).split('/').pop()),
        artist: x.artist || 'Hachimi-C', src: x.src, cover: x.cover || '' }));
    }
  } catch (e) {}
  try {
    const r = await fetch('music/manifest.json');
    if (r.ok) {
      const j = await r.json();
      (Array.isArray(j) ? j : (j.files || [])).forEach(f => {
        const src = typeof f === 'string' ? f : f.src; if (!src) return;
        const path = src.startsWith('music/') ? src : 'music/' + src;
        push({ title: (typeof f === 'object' && f.title) || prettyName(path.split('/').pop()),
          artist: (typeof f === 'object' && f.artist) || 'Hachimi-C',
          src: path, cover: (typeof f === 'object' && f.cover) || '' });
      });
    }
  } catch (e) {}
  try {
    const r = await Promise.race([
      fetch(`https://api.github.com/repos/${CFG.owner}/${CFG.repo}/contents/music`),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3500))
    ]);
    if (r.ok) (await r.json()).forEach(f => {
      if (!f.name || !AUDIO_EXT.test(f.name)) return;
      push({ title: prettyName(f.name), artist: 'Hachimi-C', src: 'music/' + f.name, cover: '' });
    });
  } catch (e) {}
  // 有其他真歌时，丢掉模板里的「示例 · 把这里换成你的歌」占位
  if (out.length > 1)
    return out.filter(x => !(/demo\.mp3$/i.test(x.src) && /示例/.test(x.title)));
  return out;
}

const MODES = [
  { id: 'order',   ico: '🔁', label: '顺序播放' },
  { id: 'loop',    ico: '🔂', label: '单曲循环' },
  { id: 'shuffle', ico: '🔀', label: '随机播放' }
];
function mountPlayer() {
  document.getElementById('persistent').insertAdjacentHTML('beforeend', `
  <div class="glass" id="plist" aria-label="播放列表"></div>
  <div class="glass" id="player">
    <button class="fold" id="pFold" title="收起/展开">◀</button>
    <div class="cover" id="pCover" title="点开播放列表"></div>
    <div class="info">
      <div class="t" id="pTitle"><span>♪ 小窝 BGM</span></div>
      <div class="a" id="pArtist"><span>读取歌单…</span></div>
      <div class="bar"><i id="pBar"></i></div>
    </div>
    <div class="ctrl">
      <button id="pList" title="播放列表">☰</button>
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
    setLine('#pTitle', t);
    setLine('#pArtist', list.length ? `${a} · ${cur + 1}/${list.length}` : a);
    $('#pCover').style.background = cover ? `url("${cover}") center/cover`
      : 'linear-gradient(135deg,var(--accent),var(--accent2))';
  };
  // 可点选的播放列表：一眼看清到底加载了几首、当前第几首
  const paintList = () => {
    const box = $('#plist'); if (!box) return;
    box.innerHTML = `<h4>🎵 播放列表 <small>共 ${list.length} 首 · 点歌名即切</small></h4>` +
      (list.length ? list.map((s, i) => `
        <div class="row${i === cur ? ' cur' : ''}" data-i="${i}">
          <span class="n">${i === cur ? '▶' : String(i + 1).padStart(2, '0')}</span>
          <span class="nm">${esc(s.title)}<em>${esc(s.artist || '')}</em></span>
        </div>`).join('')
        : `<div class="emptyrow">🫧 还没读到歌～<br>把 mp3 放进 <b>music/</b> 并 push，<br>或在 <b>music.json</b> 里每首写一行。</div>`);
    $$('#plist .row[data-i]').forEach(r => r.addEventListener('click', () => {
      cur = +r.dataset.i; play(); box.classList.remove('on');
    }));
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
  const play = (seek, force) => {
    if (!list.length) return;
    const it = list[cur];
    const want = new URL(it.src, location.href).href;
    // 切歌时先 pause + load，避免「play() 被新 load 中断」导致看起来切不动
    if (audio.src !== want || force) {
      audio.pause();
      audio.src = it.src;
      audio.load();
    }
    setInfo(it.title, it.artist || 'Hachimi-C', it.cover);
    paintList();
    if (typeof seek === 'number' && seek > 0) {
      const go = () => { try { audio.currentTime = seek; } catch (e) {}
        audio.removeEventListener('loadedmetadata', go); };
      audio.addEventListener('loadedmetadata', go);
    }
    const p = audio.play();
    if (p && p.catch) p.catch(err => {
      if (err && err.name === 'AbortError') {   // 被新加载打断：等能播了自动重试
        audio.addEventListener('canplay', () => audio.play().catch(() => {}), { once: true });
      } else {
        setLine('#pArtist', '点 ▶ 继续播放'); $('#pPlay').textContent = '▶';
      }
    });
    save();
  };
  const toggle = () => { if (!list.length) return;
    if (audio.paused) { audio.src ? audio.play().catch(() => play(0, true)) : play(); }
    else audio.pause(); };

  const openList = () => { paintList(); $('#plist').classList.toggle('on'); };
  $('#pList').addEventListener('click', openList);
  $('#pCover').addEventListener('click', openList);
  document.addEventListener('click', e => {
    if (!e.target.closest('#plist') && !e.target.closest('#pList') && !e.target.closest('#pCover'))
      $('#plist')?.classList.remove('on');
  });
  $('#pPlay').addEventListener('click', toggle);
  $('#pNext').addEventListener('click', () => { cur = nextIndex(1); play(); });
  $('#pPrev').addEventListener('click', () => { cur = nextIndex(-1); play(); });
  $('#pMode').addEventListener('click', () => {
    mode = MODES[(MODES.findIndex(m => m.id === mode) + 1) % MODES.length].id;
    try { localStorage.setItem(KEY + '-mode', mode); } catch (e) {}
    paintMode();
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
  // 某一首路径写错 / 没上传时，明确报出来并自动跳到下一首，不卡死
  audio.addEventListener('error', () => {
    const it = list[cur];
    setLine('#pArtist', `⚠ 加载失败：${it ? it.src : '?'}（查文件名大小写 / 是否 push）`);
    $('#pPlay').textContent = '▶'; $('#player').classList.remove('playing');
    if (list.length > 1) setTimeout(() => {
      if (audio.error) { cur = nextIndex(1); play(); }
    }, 1200);
  });
  let tick = 0;
  audio.addEventListener('timeupdate', () => {
    if (audio.duration) $('#pBar').style.width = (audio.currentTime / audio.duration * 100) + '%';
    if (++tick % 8 === 0) save();
  });
  // 真·刷新页面时恢复上次进度（站内切页不会走到这里，歌一直在响）
  window.addEventListener('pagehide', save);
  paintMode();

  loadPlaylist().then(pl => {
    list = pl;
    if (!list.length) {
      setInfo('♪ 还没有歌', '把 mp3 放进 music/ 或填 music.json', '');
      paintList(); return;
    }
    let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (st && Number.isInteger(st.i) && st.i >= 0 && st.i < list.length) { cur = st.i; restored = true; }
    const it = list[cur];
    setInfo(it.title, it.artist || '点 ▶ 开始', it.cover);
    paintList();
    if (restored && st && st.playing) play(st.t || 0);      // 真刷新也尽量接着响
    else if (restored && st && st.t > 0)
      setLine('#pArtist', (it.artist || 'Hachimi-C') + ` · ${cur + 1}/${list.length} · 点 ▶ 接着听`);
  }).catch(() => {
    setInfo('♪ 小窝 BGM', '歌单读取失败（本地请用 http.server）', '');
    paintList();
  });
}

/* ---------- 5. 一言 ---------- */
const FALLBACK = ['愿你的每个小想法都有地方安放~ ','今天的风也很温柔~ '];
function initHitokoto() {
  const el = $('#hitokoto'); if (!el) return;
  const put = (txt, from) => { el.innerHTML = `「${esc(txt)}」 ${from ? `<b>—— ${esc(from)}</b>` : ''}`; };
  fetch(CFG.hitokoto).then(r => r.json()).then(j => put(j.hitokoto || j.text || j.data, j.from || j.from_who || ''))
    .catch(() => put(FALLBACK[Math.floor(Math.random() * FALLBACK.length)], '留言'));
  el.style.cursor = 'pointer'; el.title = '点击刷新';
  el.onclick = () => initHitokoto(); 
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

/* ---------- 7. Markdown 渲染（marked + 离线兜底 + 数学公式保护） ---------- */
/* 先把 $$...$$ / $...$ 抽成占位符，等 marked 跑完再原样塞回去。
   否则 `_` `*` `&` 会被当成 Markdown 强调符号，公式会被插进 <em> 里彻底毁掉。
   ``` 代码块里的 $ 不参与保护。 */
function protectMath(src) {
  const store = [];
  const hold = s => 'HBMATH' + (store.push(s) - 1) + 'TOKEN';
  const scan = seg => seg
    .replace(/\$\$([\s\S]+?)\$\$/g, m => '\n\n' + hold(m) + '\n\n')
    .replace(/(^|[^\\$])\$([^$\n]+?)\$(?!\$)/g, (m, pre, inner) => pre + hold('$' + inner + '$'));
  // 奇数段是 ``` 代码块，原样保留
  return { out: src.split(/(```[\s\S]*?```)/g).map((p, i) => i % 2 ? p : scan(p)).join(''), store };
}
function restoreMath(html, store) {
  const put = s => esc(s || '');   // 转义后插入 DOM，textContent 会还原成公式原文给 KaTeX
  return html
    .replace(/<p>\s*HBMATH(\d+)TOKEN\s*<\/p>/g, (m, i) => `<div class="hb-math">${put(store[+i])}</div>`)
    .replace(/HBMATH(\d+)TOKEN/g, (m, i) => put(store[+i] || m));
}
function offlineMD(src) {
  const e = esc(src);
  return e.split(/\n{2,}/).map(b => {
    if (/^#{1,3}\s/.test(b)) { const n = (b.match(/^#+/) || [''])[0].length; return `<h${n}>${b.replace(/^#+\s/,'')}</h${n}>`; }
    if (/^&gt;\s/.test(b)) return `<blockquote>${b.replace(/^&gt;\s?/gm,'')}</blockquote>`;
    if (/^```/.test(b)) return `<pre><code>${b.replace(/^```\w*\n?|```$/g,'')}</code></pre>`;
    if (/^[-*]\s/m.test(b)) return `<ul>${b.replace(/^[-*]\s?/gm, m => '<li>').replace(/<\/li>(?![\s\S]*<li>)/,'</li>')}</ul>`;
    return `<p>${b.replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/`(.+?)`/g,'<code>$1</code>').replace(/\[(.+?)\]\((.+?)\)/g,'<a href="$2">$1</a>').replace(/\n/g,'<br>')}</p>`;
  }).join('');
}
function renderMD(src) {
  const { out, store } = protectMath(src);
  return restoreMath(window.marked ? marked.parse(out) : offlineMD(out), store);
}

/* ---------- 7.5 KaTeX：把 $$...$$ / $...$ 渲染成真正的公式 ---------- */
const KATEX_CDN = [
  { css: 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css',
    js : 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js',
    ar : 'https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/auto-render.min.js' },
  { css: 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.css',
    js : 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.js',
    ar : 'https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/contrib/auto-render.min.js' }
];
let mathPromise = null;
function loadOneScript(urls) {
  return new Promise(res => {
    let i = 0;
    const tryNext = () => {
      if (i >= urls.length) return res(false);
      const s = document.createElement('script');
      s.src = urls[i++]; s.async = true;
      s.onload = () => res(true);
      s.onerror = tryNext;
      document.head.appendChild(s);
    };
    tryNext();
  });
}
function loadMath() {
  if (mathPromise) return mathPromise;
  mathPromise = (async () => {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = KATEX_CDN[0].css;
    l.onerror = () => { const b = document.createElement('link');
      b.rel = 'stylesheet'; b.href = KATEX_CDN[1].css; document.head.appendChild(b); };
    document.head.appendChild(l);
    const ok = await loadOneScript(KATEX_CDN.map(c => c.js));
    if (!ok) return false;
    return loadOneScript(KATEX_CDN.map(c => c.ar));
  })();
  return mathPromise;
}
async function renderMath(root) {
  const ok = await loadMath();
  if (!ok || !window.renderMathInElement || !root) return;
  try {
    renderMathInElement(root, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '$',  right: '$',  display: false },
        { left: '\\(', right: '\\)', display: false }
      ],
      ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option'],
      throwOnError: false,   // 个别公式写错只标红，不会整页崩
      errorColor: '#ff8fab',
      strict: false,
      trust: false
    });
    $$('.hb-math', root).forEach(n => n.classList.add('math-done'));
  } catch (e) {}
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
        ? `<div class="empty glass">没有找到相关文章，换个词试试～</div>`
        : `<div class="empty glass">还没读到文章～<br>请确认 <code>blogs/</code> 和里面的 <code>.md</code> 已一起 push，<br>并且仓库根目录有 <code>.nojekyll</code> 这个空文件 </div>`);
    renderMath(box);   // 摘要里若带公式也一并渲染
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
  if (!/^blogs\/[^/]+\.md$/.test(f)) { host.innerHTML = `<div class="empty glass">文章地址不太对呀… </div>`; return; }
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
    renderMath(host);   // 把 $$...$$ / $...$ 变成真正的公式
  } catch (e) { host.innerHTML = `<div class="empty glass">这篇文章还在路上… </div>`; }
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

/* ---------- 11. 可展开侧边栏（顶栏 + 按钮） ---------- */
function mountDrawer() {
  const links = [
    { ico: '🏠', txt: '首页',       href: 'index.html' },
    { ico: '📖', txt: '文章',   href: 'index.html#posts' },
    { ico: '🔍', txt: '搜索',   href: 'index.html#searchbar' },
    { ico: '🐙', txt: 'GitHub',     href: `https://github.com/${CFG.owner}`, out: true },
  ];
  document.getElementById('persistent').insertAdjacentHTML('beforeend', `
  <div id="drawerMask"></div>
  <aside id="drawer" aria-label="侧边导航">
    <div class="dhead">
      <button class="dclose" id="dClose" aria-label="关闭侧边栏">✕</button>
      <img class="dava" src="avatar.png" alt="avatar"
           onerror="this.outerHTML='<div class=&quot;dava&quot; style=&quot;display:grid;place-items:center;font-size:34px&quot;>😋</div>'">
      <div class="dname">哈基丞相</div>
      <div class="dbio">Ciallo～(∠・ω< )⌒🌟</div>
    </div>
    <nav class="dnav">
      ${links.map(l => `<a href="${l.href}"${l.out ? ' target="_blank" rel="noopener"' : ''}>
        <span class="ico">${l.ico}</span><span>${l.txt}</span><span class="arrow">→</span></a>`).join('')}
    </nav>
    <div class="dfoot">Made by Hachimi-C &amp; 哈基丞相<br>右滑叫出我 · 左滑 / 点空白 / Esc 收起</div>
  </aside>`);

  const d = $('#drawer'), mask = $('#drawerMask');
  const setOpen = on => {
    d.classList.toggle('on', on); mask.classList.toggle('on', on);
    document.body.classList.toggle('drawer-open', on);
    const btn = $('#menuBtn');   // #view 会被替换，每次重新取
    if (btn) { btn.setAttribute('aria-expanded', String(on)); btn.textContent = on ? '✕' : '☰'; }
  };
  // 委托到 document，按钮换页后依然生效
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

/* ---------- 13. 站内无刷新路由：切页只换 #view，播放器/交互保持在 #persistent ---------- */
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
  // 常驻层：播放器、交互、抽屉、回到顶部都挂这里，换页不会被替换掉
  const p = document.createElement('div'); p.id = 'persistent';
  document.body.appendChild(p);

  initTheme(); initClickFX(); initRouter();
  mountDrawer(); mountWaifu(); mountPlayer(); mountMisc();
  initView();          // 按当前页面渲染首页或文章页
});
