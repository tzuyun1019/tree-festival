/* ============================================================
   校慶生命樹 — 大螢幕投影端（森林版）
   分享的樹會種進畫面下方的草丘，分三排景深，越多越茂密；
   中央輪播放大展示每一棵樹與班級姓名。
   示範版：讀取 localStorage + BroadcastChannel 即時更新；
   正式版改為輪詢 GET /api/shared 或 WebSocket 推播。
   ============================================================ */

(() => {
  const feature = document.getElementById('feature');
  const forestTrees = document.getElementById('forestTrees');
  const wallCount = document.getElementById('wallCount');

  const MAX_FOREST = 60;   // 森林同時顯示的樹數上限（超過時保留最新的）

  let shared = [];
  let featureIdx = 0;
  let rotateTimer = null;
  let knownIds = new Set();

  /* ---------- 示範模式 ----------
     screen.html?demo=40  → 種入 40 棵示範樹（id 以 demo- 開頭，與真實分享分開）
     screen.html?demo=clear → 清除所有示範樹，保留真實分享 */
  (function demoSeed() {
    const param = new URLSearchParams(location.search).get('demo');
    if (param === null) return;
    let list = [];
    try { list = JSON.parse(localStorage.getItem(SHARED_KEY)) || []; } catch {}
    list = list.filter(e => !String(e.id).startsWith('demo-'));   // 先移除舊的示範樹
    if (param !== 'clear') {
      const n = Math.min(200, Math.max(1, parseInt(param, 10) || 30));
      const forestIds = FORESTS.map(f => f.id);
      const surnames = '陳林黃張李王吳劉蔡楊許鄭謝郭洪曾邱廖賴周葉蘇莊呂江何蕭羅高潘簡';
      const given = ['宇晴','沛恩','心妍','品睿','哲瑋','詩涵','承恩','宜臻','博文','芯語','承翰','雅筑','俊廷','子晴','柏宇','函霓','冠宇','芷妤','語彤','志豪','以樂','恩綺','唯真','家豪','采潔','育誠','思妤','建宏','曉彤','冠霖'];
      const treeCodes = Object.keys(TREES);
      const decorKeys = Object.keys(DECOR_SVG);
      for (let i = 0; i < n; i++) {
        const cls = `${'一二三四五六'[i % 6]}年${(i * 7 % 9) + 1}班`;
        const name = surnames[(i * 13) % surnames.length] + given[(i * 11) % given.length];
        list.push({
          id: `demo-${i}`,
          cls, name,
          treeCode: treeCodes[i % treeCodes.length],
          // 指定了森林就全部種進這一座，否則平均分配到各座森林
          forestId: FOREST_ID || forestIds[i % forestIds.length],
          placed: Array.from({ length: 2 + (i * 5) % 5 }, (_, j) => ({
            uid: `demo-${i}-${j}`,
            decor: decorKeys[(i * 3 + j * 7) % decorKeys.length],
            x: 28 + ((i * 17 + j * 31) % 44),
            y: 16 + ((i * 23 + j * 19) % 34),
            scale: 0.8 + ((i + j) % 3) * 0.25,
            rot: ((i * 29 + j * 37) % 44) - 22
          })),
          sharedAt: Date.now() - i * 45000
        });
      }
    }
    localStorage.setItem(SHARED_KEY, JSON.stringify(list));
  })();

  /* 這面大螢幕代表哪一座森林：screen.html?forest=norway
     未指定時顯示全部（方便測試與單一螢幕的場合） */
  const FOREST_ID = new URLSearchParams(location.search).get('forest');
  const FOREST = FORESTS.find(f => f.id === FOREST_ID) || null;

  function applyForestIdentity() {
    if (!FOREST) return;
    document.getElementById('screenTitle').textContent = FOREST.name;
    document.getElementById('screenPlace').textContent = FOREST.place;
    document.title = `${FOREST.name} · 校慶生命樹`;
  }

  function loadShared() {
    let all = [];
    try { all = JSON.parse(localStorage.getItem(SHARED_KEY)) || []; } catch { all = []; }
    shared = FOREST ? all.filter(e => e.forestId === FOREST.id) : all;
    shared.sort((a, b) => b.sharedAt - a.sharedAt);   // 新 → 舊
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  /* 由 id 產生穩定且分佈均勻的雜湊值。
     djb2 之後再做一次雪崩混合（fmix32），否則像 demo-1 / demo-2 這種
     只差一個字元的 id 會算出極相近的值，導致樹全部擠在同一個位置。 */
  function hash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b) >>> 0;
    h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35) >>> 0;
    h ^= h >>> 16;
    return h >>> 0;
  }

  /* 渲染一棵樹（含裝飾）的內層 HTML */
  function treeHTML(entry) {
    const tree = TREES[entry.treeCode];
    if (!tree) return '';
    let decor = '';
    for (const p of (entry.placed || [])) {
      decor += `<div class="decor-item" style="left:${p.x}%;top:${p.y}%;width:${15 * p.scale}%">` +
        (DECOR_SVG[p.decor] || '').replace('<svg ', `<svg style="transform:rotate(${p.rot}deg)" `) +
        '</div>';
    }
    return `<img class="tree" src="${tree.img}" alt="${tree.name}">${decor}`;
  }

  /* ---------- 中央輪播（一次兩棵，加快輪播速度） ---------- */
  function cardHTML(entry) {
    const tree = TREES[entry.treeCode];
    if (!tree) return '';
    return `
      <div class="card">
        <div class="frame">${treeHTML(entry)}</div>
        <div class="who">
          <div class="nm">${esc(entry.cls)}<b> ${esc(entry.name)} </b>的生命樹</div>
          <div class="tr">${tree.name}<span class="tag">${tree.type}</span></div>
        </div>
      </div>`;
  }

  function renderFeature(idx, animate) {
    if (!shared.length) return;
    const pair = [shared[idx % shared.length]];
    if (shared.length > 1) pair.push(shared[(idx + 1) % shared.length]);
    feature.classList.remove('swap');
    if (animate) void feature.offsetWidth;
    feature.innerHTML = pair.map(cardHTML).join('');
    if (animate) feature.classList.add('swap');
  }

  function startRotate() {
    clearInterval(rotateTimer);
    rotateTimer = setInterval(() => {
      if (!shared.length) return;
      featureIdx = (featureIdx + 2) % shared.length;
      renderFeature(featureIdx, true);
    }, 8000);
  }

  /* ---------- 森林 ---------- */
  function renderForest(newIds) {
    wallCount.textContent = shared.length;
    const visible = shared.slice(0, MAX_FOREST);
    forestTrees.innerHTML = '';
    if (!visible.length) return;

    // 樹越多、單棵畫得越小；但保留下限讓樹彼此重疊，才有森林的密度感
    const scale = Math.max(0.72, Math.min(1.15, Math.sqrt(14 / visible.length)));
    forestTrees.style.setProperty('--fs', scale.toFixed(3));
    const ROW_BOTTOM = [52, 28, 1];   // 三排的基準高度（%），再逐棵加入錯落

    // 依雜湊分三排（景深），排內平均分佈再加抖動，避免擠成一團
    const rows = [[], [], []];
    for (const e of visible) {
      const h = hash(e.id);
      rows[h % 3].push({ entry: e, h });
    }

    const frag = document.createDocumentFragment();
    // 一次長出多棵（例如剛載入）時逐棵錯開，像森林慢慢長起來；單棵新分享則立刻彈出
    const staggering = newIds && newIds.size > 3;
    let grown = 0;
    rows.forEach((list, row) => {
      list.sort((a, b) => a.h - b.h);        // 穩定排序 → 新樹加入時舊樹不會亂跳
      const span = 94 / list.length;
      list.forEach((item, i) => {
        const jitter = (((item.h >>> 8) % 1000) / 1000 - 0.5) * span * 0.55;
        const x = Math.min(97, Math.max(3, 3 + span * (i + 0.5) + jitter));
        const el = document.createElement('div');
        el.className = `f-tree row${row}`;
        el.style.left = x + '%';
        // 同一排內高低錯落 ±2.5%，避免排成一直線
        el.style.bottom = (ROW_BOTTOM[row] + ((((item.h >>> 18) % 100) / 100) - 0.5) * 5).toFixed(2) + '%';
        el.innerHTML = `<div class="mini">${treeHTML(item.entry)}</div>`;
        if (newIds && newIds.has(item.entry.id)) {
          el.classList.add('grow');
          if (staggering) el.style.animationDelay = (grown++ * 0.045).toFixed(3) + 's';
        }
        frag.appendChild(el);                // 後排先畫，同排由左至右自然重疊
      });
    });
    forestTrees.appendChild(frag);
  }

  /* ---------- 更新 ---------- */
  function refresh(newEntry) {
    loadShared();
    const newIds = new Set(shared.filter(s => !knownIds.has(s.id + ':' + s.sharedAt)).map(s => s.id));
    knownIds = new Set(shared.map(s => s.id + ':' + s.sharedAt));

    renderForest(newIds.size ? newIds : null);

    if (!shared.length) {
      const nm = FOREST ? FOREST.name : '這座森林';
      feature.innerHTML = `<div class="empty-screen">${nm}還在等第一棵生命樹<br>快用手機把你的樹種進來吧</div>`;
      return;
    }
    if (newEntry) {
      featureIdx = shared.findIndex(s => s.id === newEntry.id);
      if (featureIdx < 0) featureIdx = 0;
      renderFeature(featureIdx, true);
    } else {
      featureIdx = Math.min(featureIdx, shared.length - 1);
      renderFeature(featureIdx, false);
    }
    startRotate();
  }

  /* 即時更新：同機示範用 BroadcastChannel；跨頁籤亦支援 storage 事件 */
  if ('BroadcastChannel' in window) {
    new BroadcastChannel(CHANNEL_NAME).onmessage = (e) => {
      if (!e.data || e.data.type !== 'share') return;
      // 分享到別座森林的樹不影響這一面螢幕
      if (FOREST && e.data.entry.forestId !== FOREST.id) return;
      refresh(e.data.entry);
    };
  }
  window.addEventListener('storage', (e) => {
    if (e.key === SHARED_KEY) refresh();
  });

  /* 飄落的葉子 */
  const leaves = document.getElementById('leaves');
  const colors = ['#a3c25a', '#7fa863', '#c8ddb6', '#f0b64a', '#ef8fa3'];
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('span');
    el.className = 'leaf';
    const size = 8 + Math.random() * 10;
    el.style.width = size + 'px';
    el.style.height = size * 0.8 + 'px';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.background = colors[i % colors.length];
    el.style.animationDuration = (9 + Math.random() * 10) + 's';
    el.style.animationDelay = (-Math.random() * 12) + 's';
    leaves.appendChild(el);
  }

  applyForestIdentity();
  refresh();
})();
