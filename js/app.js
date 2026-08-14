/* ============================================================
   校慶生命樹 — 學生端互動邏輯
   示範版以 localStorage 保存狀態、BroadcastChannel 同步大螢幕；
   正式上線時將 store/share 兩處改接後端 API 即可。
   ============================================================ */

(() => {
  const $ = (id) => document.getElementById(id);

  const stage = $('stage');
  const treeImg = $('treeImg');
  const decorLayer = $('decorLayer');
  const emptyState = $('emptyState');
  const toolbar = $('decorToolbar');
  const channel = ('BroadcastChannel' in window) ? new BroadcastChannel(CHANNEL_NAME) : null;

  /* ---------- 狀態 ---------- */
  let state = load() || {
    profile: { cls: '三年二班', name: '王小明' },
    treeCode: null,
    bag: {},          // decorKey -> 數量（尚未掛上的）
    placed: [],       // {uid, decor, x, y, scale, rot}
    redeemed: [],     // 已兌換過的闖關代碼（＝闖過的關卡）
    shared: false,
    forestId: null    // 上次選擇投影的森林
  };
  state.redeemed = state.redeemed || [];
  let selectedUid = null;
  let pickedForest = state.forestId || null;

  /* 累計兌換的裝飾品數量 = 闖過的關卡數（不論是否掛上樹） */
  const questCount = () => state.redeemed.length;

  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
  }
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  /* ---------- 吐司 ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* ---------- 渲染 ---------- */
  function renderProfile() {
    $('chipClass').textContent = state.profile.cls;
    $('chipName').textContent = state.profile.name;
  }

  function renderTree(withAnimation) {
    const tree = TREES[state.treeCode];
    if (!tree) {
      emptyState.hidden = false;
      treeImg.hidden = true;
      $('treeCard').classList.remove('show');
      return;
    }
    emptyState.hidden = true;
    treeImg.hidden = false;
    treeImg.src = tree.img;
    $('cardName').textContent = tree.name;
    $('cardType').textContent = `${tree.type} · ${tree.typeSub}`;
    $('cardMotto').textContent = tree.motto;
    $('treeCard').classList.add('show');
    if (withAnimation) {
      stage.classList.remove('entering');
      void stage.offsetWidth;
      stage.classList.add('entering');
    }
  }

  function renderDecor() {
    decorLayer.innerHTML = '';
    for (const item of state.placed) {
      const el = document.createElement('div');
      el.className = 'decor-item';
      el.dataset.uid = item.uid;
      el.style.left = item.x + '%';
      el.style.top = item.y + '%';
      el.style.width = (15 * item.scale) + '%';
      el.innerHTML = DECOR_SVG[item.decor] || '';
      el.firstElementChild.style.transform = `rotate(${item.rot}deg)`;
      if (item.uid === selectedUid) el.classList.add('selected');
      decorLayer.appendChild(el);
    }
    positionToolbar();
  }

  function renderTray() {
    const list = $('trayList');
    const entries = Object.entries(state.bag).filter(([, n]) => n > 0);
    const placedCount = state.placed.length;
    $('trayCount').textContent = placedCount ? `已掛上 ${placedCount} 個` : '';
    if (!entries.length) {
      list.innerHTML = `<p class="hint">${placedCount
        ? '背包空了——所有裝飾品都掛上樹了！繼續闖關收集更多吧。'
        : '還沒有裝飾品——去參加闖關遊戲，把拿到的代碼輸入上方吧！'}</p>`;
      return;
    }
    list.innerHTML = '';
    for (const [key, n] of entries) {
      const meta = Object.values(DECOR_CODES).find(d => d.decor === key);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tray-item';
      btn.innerHTML = `<span class="badge">${n}</span><span class="thumb">${DECOR_SVG[key]}</span><span>${meta ? meta.label : key}</span>`;
      btn.addEventListener('click', () => placeFromTray(key));
      list.appendChild(btn);
    }
  }

  function renderShareState() {
    // 按鈕保持可按：未達標時點下去會出現鼓勵訊息，學生才知道還差多少
    $('shareBtn').disabled = !state.treeCode;
    $('sharedRibbon').classList.toggle('show', !!state.shared);
  }

  /* 闖關進度：8 顆點 + 文字 */
  function renderQuest(justGot) {
    const n = questCount();
    const need = MIN_DECOR_TO_SHARE;
    const dots = $('questDots');
    dots.innerHTML = '';
    for (let i = 0; i < need; i++) {
      const d = document.createElement('i');
      if (i < n) d.classList.add('on');
      if (justGot && i === n - 1) d.classList.add('just');
      dots.appendChild(d);
    }
    const txt = $('questText');
    if (n >= need) {
      txt.className = 'txt done';
      txt.innerHTML = `已闖過 <b>${n}</b> 關，可以分享到大螢幕了！`;
    } else {
      txt.className = 'txt';
      txt.innerHTML = `闖關進度 <b>${n}/${need}</b>　再 ${need - n} 關就能分享`;
    }
  }

  function renderAll(anim) {
    renderProfile();
    renderTree(anim);
    renderDecor();
    renderTray();
    renderQuest(false);
    renderShareState();
  }

  /* ---------- 代碼兌換 ---------- */
  function redeem() {
    const input = $('codeInput');
    const code = input.value.trim().toUpperCase();
    if (!code) { toast('請先輸入代碼'); return; }

    if (TREES[code]) {
      if (state.treeCode === code) { toast('這棵樹已經在陪你了'); input.value = ''; return; }
      if (state.treeCode) { toast('你已經有專屬的生命樹囉'); input.value = ''; return; }
      state.treeCode = code;
      save();
      renderAll(true);
      openTreeModal(TREES[code]);
      input.value = '';
      return;
    }

    if (DECOR_CODES[code]) {
      const { decor, label, station } = DECOR_CODES[code];
      if (!state.treeCode) { toast('先輸入樹苗代碼，讓你的樹發芽吧'); return; }
      state.redeemed = state.redeemed || [];
      if (state.redeemed.includes(code)) { toast('這個關卡的代碼已經兌換過囉'); input.value = ''; return; }
      state.redeemed.push(code);
      state.bag[decor] = (state.bag[decor] || 0) + 1;
      save();
      renderTray();
      renderQuest(true);
      const n = questCount();
      if (n === MIN_DECOR_TO_SHARE) {
        toast(`太棒了！你已闖過 ${n} 關，現在可以把樹分享到大螢幕了`);
      } else if (n < MIN_DECOR_TO_SHARE) {
        toast(`完成「${station}」！獲得 ${label}　還差 ${MIN_DECOR_TO_SHARE - n} 關可以分享`);
      } else {
        toast(`完成「${station}」！獲得裝飾品：${label}`);
      }
      input.value = '';
      return;
    }

    toast('代碼不對喔，再檢查一下');
  }

  function openTreeModal(tree) {
    $('modalTreeImg').src = tree.img;
    $('modalTypeName').textContent = tree.name;
    $('modalTypeSub').textContent = `${tree.type} · ${tree.typeSub}`;
    $('modalDesc').textContent = tree.desc;
    $('treeModal').classList.add('show');
  }

  /* ---------- 裝飾品放置與拖曳 ---------- */
  function placeFromTray(decorKey) {
    if (!state.treeCode) { toast('先輸入樹苗代碼吧'); return; }
    state.bag[decorKey]--;
    const uid = 'd' + Date.now() + Math.random().toString(36).slice(2, 6);
    state.placed.push({
      uid,
      decor: decorKey,
      x: 26 + Math.random() * 48,   // 樹冠附近隨機落點（散開一點，避免疊在一起）
      y: 14 + Math.random() * 42,
      scale: 1,
      rot: Math.round((Math.random() - 0.5) * 24)
    });
    selectedUid = uid;
    save();
    renderDecor();
    renderTray();
    const el = decorLayer.querySelector(`[data-uid="${uid}"]`);
    if (el) el.classList.add('pop');
  }

  function positionToolbar() {
    const item = state.placed.find(p => p.uid === selectedUid);
    if (!item) { toolbar.classList.remove('show'); return; }
    toolbar.classList.add('show');
    const stageRect = stage.getBoundingClientRect();
    const px = item.x / 100 * stageRect.width;
    const py = item.y / 100 * stageRect.height;
    const itemH = 0.15 * item.scale * stageRect.width;
    toolbar.style.left = Math.min(Math.max(px, 90), stageRect.width - 90) + 'px';
    const below = py + itemH / 2 + 10;
    toolbar.style.top = (below + 56 > stageRect.height ? py - itemH / 2 - 60 : below) + 'px';
  }

  // 拖曳
  let drag = null;
  decorLayer.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.decor-item');
    if (!el) return;
    e.preventDefault();
    const uid = el.dataset.uid;
    selectedUid = uid;
    renderDecor();
    const target = decorLayer.querySelector(`[data-uid="${uid}"]`);
    const rect = stage.getBoundingClientRect();
    drag = { uid, rect, moved: false };
    target.classList.add('dragging');
    target.setPointerCapture && target.setPointerCapture(e.pointerId);
  });
  window.addEventListener('pointermove', (e) => {
    if (!drag) return;
    e.preventDefault();
    const item = state.placed.find(p => p.uid === drag.uid);
    if (!item) return;
    drag.moved = true;
    item.x = Math.min(98, Math.max(2, (e.clientX - drag.rect.left) / drag.rect.width * 100));
    item.y = Math.min(98, Math.max(2, (e.clientY - drag.rect.top) / drag.rect.height * 100));
    const el = decorLayer.querySelector(`[data-uid="${drag.uid}"]`);
    if (el) { el.style.left = item.x + '%'; el.style.top = item.y + '%'; }
    toolbar.classList.remove('show');
  }, { passive: false });
  window.addEventListener('pointerup', () => {
    if (!drag) return;
    const el = decorLayer.querySelector(`[data-uid="${drag.uid}"]`);
    if (el) el.classList.remove('dragging');
    save();
    positionToolbar();
    drag = null;
  });

  // 點空白處取消選取
  stage.addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.decor-item') && !e.target.closest('.decor-toolbar')) {
      selectedUid = null;
      renderDecor();
    }
  });

  // 工具列操作
  toolbar.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const item = state.placed.find(p => p.uid === selectedUid);
    if (!item) return;
    const act = btn.dataset.act;
    if (act === 'bigger') item.scale = Math.min(2.2, item.scale + 0.18);
    if (act === 'smaller') item.scale = Math.max(0.5, item.scale - 0.18);
    if (act === 'rotate') item.rot = (item.rot + 22) % 360;
    if (act === 'delete') {
      state.placed = state.placed.filter(p => p.uid !== selectedUid);
      state.bag[item.decor] = (state.bag[item.decor] || 0) + 1;   // 收回背包
      selectedUid = null;
      renderTray();
    }
    save();
    renderDecor();
  });

  /* ---------- 分享 ---------- */
  /* 未達標時的鼓勵訊息 */
  function openNeedMore() {
    const n = questCount();
    const left = MIN_DECOR_TO_SHARE - n;
    $('needMoreText').innerHTML = n === 0
      ? `要把樹送上大螢幕，需要先收集 <b>${MIN_DECOR_TO_SHARE}</b> 個裝飾品——也就是闖過 ${MIN_DECOR_TO_SHARE} 關遊戲。`
      : `你已經收集了 <b>${n}</b> 個裝飾品，再闖 <b>${left}</b> 關就可以了！`;
    const dots = $('needMoreDots');
    dots.innerHTML = '';
    for (let i = 0; i < MIN_DECOR_TO_SHARE; i++) {
      const d = document.createElement('i');
      if (i < n) d.classList.add('on');
      dots.appendChild(d);
    }
    const cheers = [
      '每一關都會讓你的樹更漂亮，加油！',
      '快去找下一個關卡吧，你已經很接近了！',
      '收集越多裝飾品，你的樹就越獨一無二。',
      '別擔心，裝飾品不用全部掛上去也算數喔！'
    ];
    $('needMoreCheer').textContent = left <= 2
      ? '就快到了！再一下下你的樹就能和大家見面。'
      : cheers[n % cheers.length];
    $('needMoreModal').classList.add('show');
  }
  $('needMoreOk').addEventListener('click', () => $('needMoreModal').classList.remove('show'));

  /* 森林選擇 */
  function renderForestPicker() {
    const list = $('forestList');
    list.innerHTML = '';
    for (const f of FORESTS) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'forest-opt';
      btn.setAttribute('aria-pressed', String(pickedForest === f.id));
      btn.innerHTML =
        `<span class="dot" style="background:${f.hue}">` +
        `<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg></span>` +
        `<span class="nm">${f.name}</span><span class="pl">${f.place}</span>`;
      btn.addEventListener('click', () => {
        pickedForest = f.id;
        renderForestPicker();
        const ok = $('shareConfirm');
        ok.disabled = false;
        ok.textContent = `投影到${f.name}`;
      });
      list.appendChild(btn);
    }
    // 未選取時隱藏勾勾（用透明度，維持版面穩定）
    list.querySelectorAll('.forest-opt').forEach(el => {
      el.querySelector('.dot').style.opacity = el.getAttribute('aria-pressed') === 'true' ? '1' : '.28';
    });
  }

  $('shareBtn').addEventListener('click', () => {
    if (questCount() < MIN_DECOR_TO_SHARE) { openNeedMore(); return; }
    const tree = TREES[state.treeCode];
    $('shareClass').textContent = state.profile.cls;
    $('shareName').textContent = state.profile.name;
    $('shareTree').textContent = tree.name;
    const ok = $('shareConfirm');
    if (pickedForest) {
      const f = FORESTS.find(x => x.id === pickedForest);
      ok.disabled = false;
      ok.textContent = f ? `投影到${f.name}` : '確定分享';
    } else {
      ok.disabled = true;
      ok.textContent = '選一座森林';
    }
    renderForestPicker();
    $('shareModal').classList.add('show');
  });
  $('shareCancel').addEventListener('click', () => $('shareModal').classList.remove('show'));
  $('shareConfirm').addEventListener('click', () => {
    if (!pickedForest) { toast('請先選一座森林'); return; }
    $('shareModal').classList.remove('show');
    shareTree();
    const f = FORESTS.find(x => x.id === pickedForest);
    $('doneText').innerHTML = f
      ? `你的樹已經種進<b>${f.name}</b>！<br>快到「${f.place}」的大螢幕找找看自己的樹。<br>之後繼續裝飾，再分享一次就會更新。`
      : '快抬頭看看！你的生命樹正在和大家一起慶祝校慶。';
    $('doneModal').classList.add('show');
  });
  $('doneOk').addEventListener('click', () => $('doneModal').classList.remove('show'));

  function shareTree() {
    // 示範版：寫入 localStorage 並廣播；正式版改為 POST /api/share
    const entry = {
      id: state.profile.cls + '-' + state.profile.name,
      cls: state.profile.cls,
      name: state.profile.name,
      treeCode: state.treeCode,
      forestId: pickedForest,
      placed: state.placed,
      sharedAt: Date.now()
    };
    state.forestId = pickedForest;
    let shared = [];
    try { shared = JSON.parse(localStorage.getItem(SHARED_KEY)) || []; } catch {}
    shared = shared.filter(s => s.id !== entry.id);   // 重複分享 → 更新
    shared.push(entry);
    localStorage.setItem(SHARED_KEY, JSON.stringify(shared));
    channel && channel.postMessage({ type: 'share', entry });
    state.shared = true;
    save();
    renderShareState();
  }

  /* ---------- 樹木冊 ---------- */
  function escHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function albumTreeHTML(entry) {
    const tree = TREES[entry.treeCode];
    if (!tree) return '';
    let decor = '';
    for (const p of (entry.placed || [])) {
      decor += `<div class="decor-item" style="left:${p.x}%;top:${p.y}%;width:${15 * p.scale}%">` +
        (DECOR_SVG[p.decor] || '').replace('<svg ', `<svg style="transform:rotate(${p.rot}deg)" `) +
        '</div>';
    }
    return `<img src="${tree.img}" alt="${tree.name}">${decor}`;
  }

  function renderAlbum() {
    // 示範版讀 localStorage；正式版改為 GET /api/shared
    let list = [];
    try { list = JSON.parse(localStorage.getItem(SHARED_KEY)) || []; } catch {}
    list.sort((a, b) => b.sharedAt - a.sharedAt);
    const myId = state.profile.cls + '-' + state.profile.name;
    $('albumCount').textContent = list.length;
    $('album').classList.toggle('is-empty', !list.length);
    $('albumGrid').innerHTML = list.map(e => {
      const f = FORESTS.find(x => x.id === e.forestId);
      return `
      <div class="album-card">
        <div class="mini">${albumTreeHTML(e)}</div>
        <div class="nm"><span>${escHtml(e.cls)}</span>${escHtml(e.name)}</div>
        ${f ? `<span class="forest-tag">${escHtml(f.name)}</span>` : ''}
        ${e.id === myId ? '<span class="mine-tag">我的樹</span>' : ''}
      </div>`;
    }).join('');
  }

  $('albumBtn').addEventListener('click', () => {
    renderAlbum();
    $('album').hidden = false;
  });
  $('albumBack').addEventListener('click', () => { $('album').hidden = true; });
  // 樹木冊開著的時候有人分享 → 即時更新
  channel && channel.addEventListener('message', (e) => {
    if (e.data && e.data.type === 'share' && !$('album').hidden) renderAlbum();
  });
  window.addEventListener('storage', (e) => {
    if (e.key === SHARED_KEY && !$('album').hidden) renderAlbum();
  });

  /* ---------- 個人資料（示範用） ---------- */
  $('studentChip').addEventListener('click', () => {
    $('profileClass').value = state.profile.cls;
    $('profileName').value = state.profile.name;
    $('profileModal').classList.add('show');
  });
  $('profileCancel').addEventListener('click', () => $('profileModal').classList.remove('show'));
  $('profileSave').addEventListener('click', () => {
    state.profile.cls = $('profileClass').value.trim() || state.profile.cls;
    state.profile.name = $('profileName').value.trim() || state.profile.name;
    save();
    renderProfile();
    $('profileModal').classList.remove('show');
  });

  /* ---------- 事件 ---------- */
  $('redeemBtn').addEventListener('click', redeem);
  $('codeInput').addEventListener('keydown', (e) => { if (e.key === 'Enter') redeem(); });
  $('treeModalOk').addEventListener('click', () => $('treeModal').classList.remove('show'));
  window.addEventListener('resize', positionToolbar);

  renderAll(false);
})();
