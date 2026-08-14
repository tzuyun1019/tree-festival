/* ============================================================
   校慶生命樹 — 活動資料定義
   樹種資料來源：學生類型生命樹對照表（Google Sheet）
   裝飾品目前為示範用素材，之後由老師提供正式圖檔後替換
   ============================================================ */

const TREES = {
  WILD: {
    id: 'wild',
    code: 'WILD',
    name: '狂野多肉之樹',
    en: 'Wild Succulent Tree',
    type: '半獸人',
    typeSub: '導師的大寶貝',
    motto: '頑強的生命力，需要耐心灌溉',
    desc: '雖然調皮、橫衝直撞，但內在無比純真、充滿活力。只要用愛心與耐心細心修剪與灌溉，多肉的刺終會軟化，綻放出最獨特的花朵。',
    img: 'assets/trees/wild.png',
    tint: '#e8985a'
  },
  EVERGREEN: {
    id: 'evergreen',
    code: 'EVERGREEN',
    name: '常青神聖橡樹',
    en: 'Evergreen Sacred Oak',
    type: '優良楷模',
    typeSub: '導師的安心丸',
    motto: '穩定的基石，安心的庇護',
    desc: '橡樹代表沉穩、可靠與榮譽。深扎的根基象徵自律與良好的品格，是班級裡最安定的力量，茂密的樹冠為班級帶來秩序與安心。',
    img: 'assets/trees/evergreen.png',
    tint: '#4f8e63'
  },
  WILLOW: {
    id: 'willow',
    code: 'WILLOW',
    name: '時之蒲公英柳樹',
    en: 'Chronos Weeping Willow',
    type: '流浪人',
    typeSub: '自由的神遊者',
    motto: '漂泊的靈魂，校準時間的羈絆',
    desc: '心思常常飄向教室之外的時空。垂下的柳條象徵每一次溫柔的提醒與拉回，就像微風將飄散的蒲公英種子重新召喚回樹幹旁。',
    img: 'assets/trees/willow.png',
    tint: '#a3c25a'
  },
  MUSHROOM: {
    id: 'mushroom',
    code: 'MUSHROOM',
    name: '溫柔微光蕈樹',
    en: 'Luminescent Mushroom Tree',
    type: '阿宅',
    typeSub: '角落裡安靜的力量',
    motto: '低調的內在宇宙，等待共鳴的微光',
    desc: '平時安靜、不喜引人注目，但內心世界極其豐富。在懂他們的同好或適當契機下，那抹安靜的螢光會綻放出令人驚豔的才華。',
    img: 'assets/trees/mushroom.png',
    tint: '#7fb8a8'
  },
  THUNDER: {
    id: 'thunder',
    code: 'THUNDER',
    name: '風暴雷擊木',
    en: 'Storm-Struck Thunder Tree',
    type: '大哥大',
    typeSub: '不屈的領導潛能',
    motto: '挑戰風暴的代價，不屈的領導潛能',
    desc: '外表看似叛逆、桀驁不馴，但內在樹液熱血且講義氣。若能正確引導，將不再只是承受雷擊，而是能成為保護弱小、帶領眾人的領袖。',
    img: 'assets/trees/thunder.png',
    tint: '#b56b45'
  }
};

/* ---- 裝飾品（示範素材，手繪水彩風 SVG）----
   viewBox 均為 0 0 48 48，之後可直接換成老師提供的 PNG 圖檔 */
const DECOR_SVG = {
  star: `<svg viewBox="0 0 48 48"><path d="M24 5c1.2 5.4 3.1 9.8 5.4 12.2 2.4 2.4 7 4.1 12.6 5-5.2 1.5-9.7 3.4-12.3 5.8-2.4 2.3-4.4 6.7-5.7 12-1-5.3-2.9-9.7-5.3-12.1-2.5-2.5-7-4.3-12.7-5.7 5.6-.9 10.2-2.6 12.6-5C21 14.8 22.9 10.4 24 5z" fill="#f6c944" opacity=".9"/><path d="M24 9.5c.9 4 2.4 7.3 4.2 9.1 1.8 1.8 5.2 3.2 9.4 4-3.9 1.2-7.3 2.7-9.2 4.5-1.8 1.8-3.4 5-4.4 9-.8-4-2.3-7.2-4.1-9.1-1.9-1.9-5.3-3.4-9.5-4.4 4.2-.8 7.6-2.1 9.4-3.9 1.8-1.8 3.3-5.1 4.2-9.2z" fill="#ffe08a" opacity=".85"/></svg>`,
  bow: `<svg viewBox="0 0 48 48"><path d="M24 24c-4-6-11-9.5-15.5-8C4.6 17.3 4 22 6 26c2 4.1 7 6.4 11.5 5C21.7 29.7 24 24 24 24z" fill="#ef8fa3" opacity=".9"/><path d="M24 24c4-6 11-9.5 15.5-8 3.9 1.3 4.5 6 2.5 10-2 4.1-7 6.4-11.5 5C26.3 29.7 24 24 24 24z" fill="#f4a9ba" opacity=".9"/><circle cx="24" cy="24" r="4.2" fill="#d9647e"/><path d="M21 27l-4 12 5-3 2 4 2-4 5 3-4-12z" fill="#ef8fa3" opacity=".75"/></svg>`,
  lantern: `<svg viewBox="0 0 48 48"><rect x="20" y="6" width="8" height="4" rx="1.5" fill="#c9903f"/><path d="M24 10c8 0 12 6.3 12 14s-4 14-12 14S12 31.7 12 24s4-14 12-14z" fill="#ee6d4e" opacity=".92"/><path d="M24 10c3 0 5 6.3 5 14s-2 14-5 14-5-6.3-5-14 2-14 5-14z" fill="#f78e6b" opacity=".9"/><path d="M16 14c-1.8 2.6-2.8 6-2.8 10s1 7.4 2.8 10M32 14c1.8 2.6 2.8 6 2.8 10s-1 7.4-2.8 10" stroke="#c94f33" stroke-width="1.4" fill="none" opacity=".65"/><rect x="21" y="38" width="6" height="3.4" rx="1.4" fill="#c9903f"/><path d="M24 41.4v3.2" stroke="#c9903f" stroke-width="2" stroke-linecap="round"/></svg>`,
  bird: `<svg viewBox="0 0 48 48"><path d="M14 27c0-7.6 5.6-13 12.4-13 5.2 0 9.6 3.3 11 8.2l4.6 2.3-4.4 2C36.4 33.8 31.3 38 25 38c-6.4 0-11-4.6-11-11z" fill="#7db3d8" opacity=".92"/><path d="M13 24c3.7-1.2 7.6-.5 9.8 1.8 2 2.1 2.5 5.3 1.4 8.6-3.4.5-6.9-.6-9-2.8-2-2.1-2.8-4.9-2.2-7.6z" fill="#a8cde8" opacity=".95"/><circle cx="31.5" cy="21.5" r="1.6" fill="#31506b"/><path d="M38.5 24.3l4.2-.9" stroke="#e8a04c" stroke-width="2.4" stroke-linecap="round"/></svg>`,
  butterfly: `<svg viewBox="0 0 48 48"><path d="M23 22C18 14 10 10.5 6.5 13.5 3 16.4 5 24 11 28c-4 3.4-4.5 8.5-1.5 10.8 3.2 2.4 9-.3 13-6z" fill="#b490d8" opacity=".9"/><path d="M25 22c5-8 13-11.5 16.5-8.5 3.5 2.9 1.5 10.5-4.5 14.5 4 3.4 4.5 8.5 1.5 10.8-3.2 2.4-9-.3-13-6z" fill="#c9a8e8" opacity=".9"/><path d="M24 15c-1.5 6-1.5 15 0 22 1.5-7 1.5-16 0-22z" fill="#6d5490"/><path d="M23 15.5c-1.5-2.5-3.6-4.3-5.5-5M25 15.5c1.5-2.5 3.6-4.3 5.5-5" stroke="#6d5490" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`,
  apple: `<svg viewBox="0 0 48 48"><path d="M24 14c2.5-2.8 7-3.6 10.4-1.6 4.6 2.7 6 9.2 3.4 15.8-2.5 6.3-7.6 11-11.8 10.6-.8-.1-1.5-.4-2-.8-.5.4-1.2.7-2 .8-4.2.4-9.3-4.3-11.8-10.6C7.6 21.6 9 15.1 13.6 12.4 17 10.4 21.5 11.2 24 14z" fill="#e4574c" opacity=".92"/><path d="M15 17c-2.4 2.2-3.3 6.3-2 10.4" stroke="#f2938a" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/><path d="M24 14c-.3-3-1.6-5.2-3.6-6.6" stroke="#7a5230" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M24.5 9.5c3-2.4 6.3-2.7 8.5-1.5-1 2.8-3.8 4.6-8 4.5z" fill="#7fae56"/></svg>`,
  flower: `<svg viewBox="0 0 48 48"><g fill="#f2a4b8" opacity=".92"><ellipse cx="24" cy="11" rx="6" ry="8"/><ellipse cx="24" cy="37" rx="6" ry="8"/><ellipse cx="11" cy="24" rx="8" ry="6"/><ellipse cx="37" cy="24" rx="8" ry="6"/><ellipse cx="14.5" cy="14.5" rx="6.4" ry="5.4" transform="rotate(-45 14.5 14.5)"/><ellipse cx="33.5" cy="14.5" rx="6.4" ry="5.4" transform="rotate(45 33.5 14.5)"/><ellipse cx="14.5" cy="33.5" rx="6.4" ry="5.4" transform="rotate(45 14.5 33.5)"/><ellipse cx="33.5" cy="33.5" rx="6.4" ry="5.4" transform="rotate(-45 33.5 33.5)"/></g><circle cx="24" cy="24" r="6.5" fill="#f6cf5c"/><circle cx="24" cy="24" r="3.4" fill="#e8b23a" opacity=".8"/></svg>`,
  bell: `<svg viewBox="0 0 48 48"><path d="M24 7c1.8 0 3.2 1.3 3.4 3 6 1.5 9.6 6.6 9.6 13.4 0 4.6 1.2 7.8 3.5 10.1 1 1 .3 2.8-1.2 2.8H8.7c-1.5 0-2.2-1.8-1.2-2.8 2.3-2.3 3.5-5.5 3.5-10.1 0-6.8 3.6-11.9 9.6-13.4.2-1.7 1.6-3 3.4-3z" fill="#f0b64a" opacity=".93"/><path d="M17 15.5c-2.6 1.8-4.1 4.8-4.1 8.5" stroke="#f8d68c" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M20 38.5a4 4 0 008 0z" fill="#d99a2e"/></svg>`,
  heart: `<svg viewBox="0 0 48 48"><path d="M24 40C15 33 7.5 26.6 7.5 18.8 7.5 13 12 9 17 9c3 0 5.6 1.5 7 3.9C25.4 10.5 28 9 31 9c5 0 9.5 4 9.5 9.8C40.5 26.6 33 33 24 40z" fill="#e96a80" opacity=".92"/><path d="M13 15c-1.6 1.3-2.6 3.2-2.6 5.4" stroke="#f4a3b2" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  flag: `<svg viewBox="0 0 48 48"><path d="M6 10c12-5 24 5 36 0v3L25 34 6 13z" fill="none"/><path d="M5 9l38 1" stroke="#8a6f4d" stroke-width="2" stroke-linecap="round"/><path d="M8 10l4.5 10L17 10z" fill="#ef8fa3"/><path d="M17.5 10l4.5 10 4.5-10z" fill="#f6c944"/><path d="M27 10l4.5 10 4.5-10z" fill="#7db3d8"/><path d="M36.5 10l4 9 3.5-9z" fill="#94c17e"/></svg>`,
  balloon: `<svg viewBox="0 0 48 48"><path d="M24 4c7.2 0 12.5 5.6 12.5 13 0 7.8-5.8 14.6-12.5 14.6S11.5 24.8 11.5 17C11.5 9.6 16.8 4 24 4z" fill="#e9738d" opacity=".9"/><path d="M17.5 9.5c-2.3 1.9-3.7 4.6-3.7 7.6" stroke="#f4a9ba" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M22 31.6l-1.6 3h7.2l-1.6-3" fill="#d9647e"/><path d="M24 34.6c-.5 3.4 1.8 4.4-.4 7.4-1.4 1.9.6 2 .6 2" stroke="#a8697a" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`,
  gift: `<svg viewBox="0 0 48 48"><rect x="8" y="18" width="32" height="24" rx="3" fill="#8fb4d9" opacity=".9"/><rect x="6" y="12" width="36" height="9" rx="2.5" fill="#a8c8e4" opacity=".95"/><rect x="21" y="12" width="6" height="30" fill="#f6cf5c"/><path d="M24 12c-3.5-.5-7-2.4-7-5 0-2 1.8-3 3.6-2.3C23 5.6 24 8.9 24 12zm0 0c3.5-.5 7-2.4 7-5 0-2-1.8-3-3.6-2.3C25 5.6 24 8.9 24 12z" fill="#e8b23a"/><path d="M11 22v16" stroke="#b8d2e8" stroke-width="2.4" stroke-linecap="round" opacity=".8"/></svg>`,
  owl: `<svg viewBox="0 0 48 48"><path d="M24 6c8.8 0 14 6.6 14 15.5 0 10-6 16.5-14 16.5S10 31.5 10 21.5C10 12.6 15.2 6 24 6z" fill="#a9825f" opacity=".92"/><path d="M12 10l4-4 3 5zM36 10l-4-4-3 5z" fill="#8d6a4a"/><circle cx="18.5" cy="19" r="6" fill="#f5ead8"/><circle cx="29.5" cy="19" r="6" fill="#f5ead8"/><circle cx="18.5" cy="19" r="2.6" fill="#4a3a2a"/><circle cx="29.5" cy="19" r="2.6" fill="#4a3a2a"/><path d="M24 22l-2.6 4h5.2z" fill="#e8a04c"/><path d="M15 30c2.5 2.4 5.6 3.7 9 3.7s6.5-1.3 9-3.7" stroke="#8d6a4a" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,
  ladybug: `<svg viewBox="0 0 48 48"><circle cx="24" cy="14" r="6.5" fill="#4a3a2a"/><path d="M18 8l-4-3M30 8l4-3" stroke="#4a3a2a" stroke-width="1.8" stroke-linecap="round"/><path d="M24 16c9.4 0 16 6.8 16 14.5 0 6.8-7.2 11.5-16 11.5S8 37.3 8 30.5C8 22.8 14.6 16 24 16z" fill="#dd4f42" opacity=".93"/><path d="M24 16v26" stroke="#4a3a2a" stroke-width="2"/><circle cx="16.5" cy="26" r="2.8" fill="#4a3a2a"/><circle cx="31.5" cy="26" r="2.8" fill="#4a3a2a"/><circle cx="14.5" cy="34" r="2.3" fill="#4a3a2a"/><circle cx="33.5" cy="34" r="2.3" fill="#4a3a2a"/><path d="M13 21c-1.6 2.2-2.6 4.9-2.6 7.8" stroke="#ef8477" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".85"/></svg>`,
  sun: `<svg viewBox="0 0 48 48"><g stroke="#f0b64a" stroke-width="2.6" stroke-linecap="round" opacity=".85"><path d="M24 3v6M24 39v6M3 24h6M39 24h6M9 9l4.2 4.2M34.8 34.8L39 39M39 9l-4.2 4.2M13.2 34.8L9 39"/></g><circle cx="24" cy="24" r="10.5" fill="#f6c944" opacity=".95"/><path d="M17.5 20c1-2.4 3.2-4 5.8-4.3" stroke="#ffe08a" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
  rainbow: `<svg viewBox="0 0 48 48"><g fill="none" stroke-linecap="round"><path d="M8 34a16 16 0 0132 0" stroke="#e9738d" stroke-width="4" opacity=".85"/><path d="M12 34a12 12 0 0124 0" stroke="#f6c944" stroke-width="4" opacity=".85"/><path d="M16 34a8 8 0 0116 0" stroke="#94c17e" stroke-width="4" opacity=".85"/><path d="M20 34a4 4 0 018 0" stroke="#7db3d8" stroke-width="4" opacity=".85"/></g><ellipse cx="9" cy="35" rx="6" ry="4.2" fill="#fdfbf5"/><ellipse cx="13" cy="36.5" rx="4.5" ry="3.2" fill="#f0ece2"/><ellipse cx="39" cy="35" rx="6" ry="4.2" fill="#fdfbf5"/><ellipse cx="35" cy="36.5" rx="4.5" ry="3.2" fill="#f0ece2"/></svg>`
};

/* ---- 闖關代號 → 裝飾品 對照 ----
   正式代號由學校提供後，僅需修改此表 */
const DECOR_CODES = {
  'A01': { decor: 'star',      label: '金色星星',   station: '第 1 關 · 智慧問答' },
  'A02': { decor: 'bow',       label: '粉紅蝴蝶結', station: '第 2 關 · 協力闖關' },
  'A03': { decor: 'lantern',   label: '慶典燈籠',   station: '第 3 關 · 創意手作' },
  'A04': { decor: 'bird',      label: '藍色小鳥',   station: '第 4 關 · 音樂律動' },
  'A05': { decor: 'butterfly', label: '紫色蝴蝶',   station: '第 5 關 · 自然探索' },
  'A06': { decor: 'apple',     label: '紅蘋果',     station: '第 6 關 · 健康活力' },
  'A07': { decor: 'flower',    label: '春日花朵',   station: '第 7 關 · 藝術彩繪' },
  'A08': { decor: 'bell',      label: '祝福鈴鐺',   station: '第 8 關 · 團隊默契' },
  'A09': { decor: 'heart',     label: '感恩愛心',   station: '第 9 關 · 感恩傳情' },
  'A10': { decor: 'flag',      label: '彩色旗串',   station: '第 10 關 · 大地遊戲' },
  'A11': { decor: 'balloon',   label: '慶祝氣球',   station: '第 11 關 · 歡樂派對' },
  'A12': { decor: 'gift',      label: '神秘禮物',   station: '第 12 關 · 尋寶任務' },
  'A13': { decor: 'owl',       label: '智慧貓頭鷹', station: '第 13 關 · 閱讀挑戰' },
  'A14': { decor: 'ladybug',   label: '幸運瓢蟲',   station: '第 14 關 · 生態觀察' },
  'A15': { decor: 'sun',       label: '暖暖太陽',   station: '第 15 關 · 陽光體能' },
  'A16': { decor: 'rainbow',   label: '雨後彩虹',   station: '第 16 關 · 夢想彩繪' }
};

/* ---- 校慶大螢幕（森林）----
   校慶當天每一面大螢幕就是一座森林，學生分享時自行挑選要投影到哪一座。
   老師確定正式名稱後改這裡即可；id 會用在大螢幕網址 screen.html?forest=<id> */
const FORESTS = [
  { id: 'norway',  name: '挪威森林', place: '中庭主舞台',   hue: '#7fa863' },
  { id: 'swiss',   name: '瑞士森林', place: '活動中心',     hue: '#7db3d8' },
  { id: 'taiwan',  name: '臺灣森林', place: '圖書館前廣場', hue: '#e8985a' },
  { id: 'sakura',  name: '櫻花森林', place: '操場看台',     hue: '#ef8fa3' }
];

/* 可分享的門檻：累計兌換的裝飾品數量（＝闖過的關卡數） */
const MIN_DECOR_TO_SHARE = 8;

const STORAGE_KEY = 'treeFestival.myTree';
const SHARED_KEY = 'treeFestival.shared';
const CHANNEL_NAME = 'tree-festival';
