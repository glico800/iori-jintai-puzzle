'use strict';
{
// 人体パズル … 臓器と 骨の ピースを、体の 正しい 場所に はめる

// ===== ここを かえると あそびかたが かわる =====
const SNAP = 1;             // ピースが すいつく 強さ（大きいほど かんたん）
const HINT_MISS = 2;        // なん回 まちがえたら、はめる 場所が 光るか（レベル1は 1回）
const YABAI_MISS = 4;       // やばいレベルでは なん回か
const HOLD_WAIT = 3;        // レベル1で、持ったまま 何秒 まよったら 光るか
const HOLD_WAIT2 = 9;       // レベル2では 何秒か（やばいレベルでは 光らない）
const YABAI_MINUS = 5;      // やばいレベルで まちがえると 何秒 へるか
const HURRY = 60;           // のこり 何秒で「あと1分！」と 言うか
const KIRA = 260;           // コンプリートの キラキラの 数
const CAMERA = 8;           // 体に 近づく はやさ
// レベル。up＝「どんどん難しくなる」の 制限時間（分）、pick＝「レベルをえらぶ」の 制限時間（分）
// shape＝はめる 場所の 形が 見える。steps＝じゅんばんに 出てくる ピース（「右左」が ある ものは 両方 出る）
const LEVELS = [
  { name: '臓器レベル1', kind: 'o', up: 3, pick: 2, shape: true, steps: ['nou hai shinzou', 'jinzou boukou', 'i kanzou daichou shouchou'] },
  { name: '臓器レベル2', kind: 'o', up: 5, pick: 3, steps: ['nou shokudou kikan hai shinzou', 'jinzou juuni suizou hizou boukou', 'i kanzou tannou daichou shouchou'] },
  { name: '骨レベル1', kind: 'b', up: 10, pick: 3, shape: true, steps: ['atama ago sebone rokkotsu kotsuban', 'jouwan zenwan te', 'momo sune ashi'] },
  { name: '骨レベル2', kind: 'b', up: 12, pick: 4, steps: ['atama ago sebone rokkotsu kotsuban sakotsu kenkou', 'jouwan zenwan te', 'momo hiza sune ashi'] },
  { name: 'やばいレベル', kind: 'x', up: 15, pick: 5, yabai: true, mix: [3, 3] },     // 臓器 ぜんぶと 骨 ぜんぶ。じゅんばんは バラバラ
];
// ステッカー。art＝絵（parts.js の 名前か、体の 名前）、if＝もらえる 条件。s は きろく
const clears = s => Object.values(s.lv).reduce((a, b) => a + b, 0);
const SEALS = [
  { id: 'l0', name: '臓器レベル1', art: ['nou'], c: '#7fd8ff', if: s => s.lv[0] },
  { id: 'l1', name: '臓器レベル2', art: ['daichou', 'shouchou'], c: '#ffe36b', if: s => s.lv[1] },
  { id: 'l2', name: '骨レベル1', art: ['ago', 'atama'], c: '#c49bff', if: s => s.lv[2] },
  { id: 'l3', name: '骨レベル2', art: ['teL'], c: '#ff9d6b', if: s => s.lv[3] },
  { id: 'l4', name: 'やばいレベル', art: ['sebone', 'rokkotsu', 'ago', 'atama'], c: '#ff5a5f', if: s => s.lv[4] },
  { id: 'baby', name: '赤ちゃん', body: 0, c: '#ffc2dc', if: s => s.body.baby },
  { id: 'kid', name: '子供', body: 1, c: '#a6e86b', if: s => s.body.kid },
  { id: 'adult', name: '大人', body: 2, c: '#7fd8ff', if: s => s.body.adult },
  { id: 'jii', name: 'おじいちゃん', body: 3, c: '#ffe36b', if: s => s.body.jii },
  { id: 'c3', name: '3回クリア', art: ['shinzou'], c: '#ffd0d0', if: s => clears(s) >= 3 },
  { id: 'c5', name: '5回クリア', art: ['i'], c: '#a5f0df', if: s => clears(s) >= 5 },
  { id: 'c10', name: '10回クリア', art: ['haiR', 'haiL'], c: '#b8d4ff', if: s => clears(s) >= 10 },
  { id: 'c15', name: '15回クリア', art: ['kanzou'], c: '#ffd98a', if: s => clears(s) >= 15 },
  { id: 'c20', name: '20回クリア', art: ['jinzouR', 'jinzouL'], c: '#d2f59a', if: s => clears(s) >= 20 },
  { id: 'c30', name: '30回クリア', art: ['kotsuban'], c: '#e3b8ff', if: s => clears(s) >= 30 },
  { id: 'nomiss', name: 'まちがい0', art: ['boukou'], c: '#9adcff', if: s => s.nomiss },
  { id: 'fast', name: '時間を半分以上のこす', art: ['ashiL'], c: '#ffb36b', if: s => s.fast },
  { id: 'all', name: '全レベル制覇', body: 1, bone: true, c: '#ffd43b', if: s => s.master },
];
// =============================================

const $ = id => document.getElementById(id);
const rnd = n => Math.floor(Math.random() * n), pick = a => a[rnd(a.length)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const FONT = '"Mochiy Pop One","Hiragino Maru Gothic ProN",sans-serif', BG = '#16968a';
const keyOf = p => p.pair || p.id;                                              // 左右を まとめた 名前
const ruby = p => /[一-龠]/.test(p.name) ? `<ruby>${p.name}<rt>${p.yomi}</rt></ruby>` : p.name;
const clock = s => { s = Math.max(0, Math.ceil(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// ----- きろく（この ブラウザの 中にだけ のこる） -----
const KEY = 'iori-jintai-puzzle';
let save = { who: 1, step: 0, lv: {}, body: {}, best: {}, seal: {}, mame: {}, mute: false };
try { save = Object.assign(save, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { /* のこせなくても あそべる */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* なにもしない */ } };
const body = () => BODIES[save.who];

// ----- 音 -----
let ac, out, talking, speaker;
const clips = {};
function wake() {
  if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); out = ac.createGain(); out.connect(ac.destination); out.gain.value = save.mute ? 0 : 1; }
  if (ac.state !== 'running') ac.resume();
}
// 声を 出す。まえの 声が のこっていたら とめる
async function say(name, delay = 0) {
  if (!ac || !VOICE[name]) return;
  const my = talking = {};
  if (!clips[name]) clips[name] = ac.decodeAudioData(Uint8Array.from(atob(VOICE[name]), c => c.charCodeAt(0)).buffer);
  const buf = await clips[name];
  if (talking !== my) return;
  if (speaker) speaker.stop();
  speaker = ac.createBufferSource(); speaker.buffer = buf; speaker.connect(out); speaker.start(ac.currentTime + delay);
}
// 音を 1つ ならす（高さ、いつ、長さ、かたち、大きさ、さいごの 高さ）
function tone(f, at = 0, len = .15, type = 'triangle', vol = .2, to = f) {
  if (!ac) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(vol, t + .01); a.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(a).connect(out); o.start(t); o.stop(t + len + .02);
}
const SCALE = [523, 587, 659, 698, 784, 880, 988, 1047, 1175];
const sfx = {
  tap() { tone(620, 0, .06, 'triangle', .15); },
  pick() { tone(420, 0, .07, 'sine', .15, 640); },
  back() { tone(300, 0, .16, 'sine', .16, 190); },
  fly() { tone(260, 0, .35, 'sine', .1, 620); },
  buzz() { for (const [a, l] of [[0, .13], [.18, .38]]) { tone(155, a, l, 'square', .1); tone(147, a, l, 'sawtooth', .1); } },     // ブッブー
  snap(n) { const f = SCALE[n % 9]; tone(150, 0, .08, 'sine', .3, 70); tone(f, .02, .2); tone(f * 2, .07, .22, 'sine', .1); },
  tick() { tone(1200, 0, .04, 'square', .05); },
  fanfare() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => { tone(f, i * .11, i === 5 ? .6 : .14, 'triangle', .2); tone(f / 2, i * .11, .16, 'square', .035); }); for (let i = 0; i < 14; i++) tone(1800 + rnd(1800), .6 + i * .09, .16, 'sine', .035); },
  seal() { tone(880, 0, .08); tone(1320, .08, .25); },
};

// ----- ピースの 大きさを しらべて、形だけの 絵も 作る -----
const Q = 2, OX = 300, OY = 40;                    // 絵の こまかさと、はみだす ぶん
function canvasOf(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; }
function measure() {
  const c = canvasOf(OX * 2, 1100), x = c.getContext('2d', { willReadFrequently: true });
  for (const p of PARTS) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(1, 0, 0, 1, OX, OY); p.draw(x);
    const d = x.getImageData(0, 0, c.width, c.height).data; let a = 1e9, b = 1e9, e = 0, f = 0;
    for (let j = 0, k = 3; j < c.height; j++) for (let i = 0; i < c.width; i++, k += 4) if (d[k] > 20) { if (i < a) a = i; if (i > e) e = i; if (j < b) b = j; f = j; }
    p.box = [a - OX, b - OY, e + 1 - OX, f + 1 - OY];
    const tint = (col, al) => { const s = canvasOf((p.box[2] - p.box[0]) * Q, (p.box[3] - p.box[1]) * Q), g = s.getContext('2d'); g.setTransform(Q, 0, 0, Q, -p.box[0] * Q, -p.box[1] * Q); p.draw(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = al; g.fillStyle = col; g.fillRect(0, 0, s.width, s.height); return s; };
    p.hole = tint('#dba27c', .74); p.white = tint('#fff', 1);
  }
}
const stamp = (g, p, img) => g.drawImage(img, p.box[0], p.box[1], p.box[2] - p.box[0], p.box[3] - p.box[1]);
// ピースの まんなか（体の 上での 場所）と 大きさ
function spot(p, b = body()) {
  const [px, py] = PIVOT[p.group], [kx, ky] = scaleOf(b, p.group), s = p.side, cx = (p.box[0] + p.box[2]) / 2, cy = (p.box[1] + p.box[3]) / 2;
  return { x: px * s + (cx - px * s) * kx, y: py + (cy - py) * ky, kx, ky, w: (p.box[2] - p.box[0]) * kx, h: (p.box[3] - p.box[1]) * ky, cx, cy };
}
const boxOf = ps => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of ps) { const s = spot(p); a = Math.min(a, s.x - s.w / 2); c = Math.max(c, s.x + s.w / 2); b = Math.min(b, s.y - s.h / 2); d = Math.max(d, s.y + s.h / 2); } return [a, b, c, d]; };
// 体 ぜんぶの はんい
function whole(b = body()) { const h = scaleOf(b, 'head')[1], a = scaleOf(b, 'arm'), l = scaleOf(b, 'leg'), w = 124 + 160 * a[0]; return [-w, 222 - 262 * h, w, 573 + 440 * l[1]]; }

// ----- 画面と カメラ -----
const cv = $('cv'), g = cv.getContext('2d');
let W, H, D, scr = 'title', time = 0;
const cam = { x: 0, y: 500, s: .4 }; let goal = null, look = null;
function size() { D = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * D; cv.height = H * D; aim(); if (goal) Object.assign(cam, goal); if (pz) trayLayout(); }
const sx = x => (x - cam.x) * cam.s + W / 2, sy = y => (y - cam.y) * cam.s + H / 2;
// 体の b の はんいが、el の 場所に ちょうど 入る カメラ
function lookAt(b, el, pad = 1.06, jump) { look = [b, el, pad]; aim(); if (jump || calm) Object.assign(cam, goal); }
function aim() {
  if (!look) return;
  const [b, el, pad] = look, r = $(el).getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;
  const s = Math.min(r.width / (b[2] - b[0]), r.height / (b[3] - b[1]), 2.4) / pad;
  goal = { s, x: (b[0] + b[2]) / 2 - (r.left + r.width / 2 - W / 2) / s, y: (b[1] + b[3]) / 2 - (r.top + r.height / 2 - H / 2) / s };
}
function show(name) {
  scr = name; for (const s of document.querySelectorAll('section')) s.hidden = s.id !== name;
  $('bar').hidden = name === 'title'; $('info').textContent = ''; $('info').className = '';
  if (name !== 'result') bits = [];
  if (name !== 'puzzle') { drag = null; if (name !== 'result') pz = null; }
}
let run = 0;                                       // やめた あとの タイマーを 無視する ための 番号
const later = (sec, f) => { const my = run; setTimeout(() => my === run && f(), sec * 1000); };

// ----- タイトル -----
let hop = 0;                                       // 体が はねる
function title() {
  run++; show('title');
  $('who').innerHTML = BODIES.map((b, i) => `<button type="button" data-i="${i}" aria-pressed="${i === save.who}">${b.name}</button>`).join('');
  $('goUp').innerHTML = `どんどん難しくなる！<small>${save.step ? 'つづき：' : ''}${LEVELS[save.step].name}から</small>`;
  $('goBook').innerHTML = `ステッカー<small>${SEALS.filter(s => save.seal[s.id]).length}/${SEALS.length}</small>`;
  lookAt(whole(), 'hero', 1.02);
}
$('who').onclick = e => { const b = e.target.closest('button'); if (!b) return; wake(); sfx.pick(); save.who = +b.dataset.i; store(); hop = 1; title(); };

// ----- レベルを えらぶ -----
let up = false, level = 0;                         // up：どんどん 難しくなる モードか
function levels() {
  run++; show('levels'); $('info').textContent = body().name;
  $('lvGrid').innerHTML = LEVELS.map((l, i) => `<button type="button" data-lv="${i}" class="${l.kind}"><canvas width="150" height="150" aria-hidden="true"></canvas><span>${l.name}<small>制限時間 ${l.pick}分${save.best[i] ? `<br>最速 ${clock(save.best[i])}` : ''}</small></span>${save.lv[i] ? '<i aria-label="クリア">★</i>' : ''}</button>`).join('');
  $('lvGrid').querySelectorAll('canvas').forEach((c, i) => paintArt(c, SEALS[i], false));
}
$('lvGrid').onclick = e => { const b = e.target.closest('button'); if (b) { up = false; start(+b.dataset.lv); } };

// ===== パズル =====
let pz = null, drag = null;
// 名前の ならびから ピースを 作る（左右 ある ものは 2つ）
const partsOf = names => names.split(' ').flatMap(n => PARTS.filter(p => keyOf(p) === n));
function start(lv) {
  run++; level = lv; wake(); sfx.tap(); show('puzzle');
  const L = LEVELS[lv]; let steps;
  if (L.yabai) {
    // 左右の ペアは おなじ 組に 入れて、バラバラに 分ける
    const mix = (bone, n) => { const o = Array.from({ length: n }, () => []); for (const k of shuffle([...new Set(PARTS.filter(p => !!p.bone === bone).map(keyOf))])) o.reduce((a, b) => b.length < a.length ? b : a).push(...partsOf(k)); return o; };
    steps = [...mix(false, L.mix[0]), ...mix(true, L.mix[1])];
  } else steps = L.steps.map(partsOf);
  const limit = (up ? L.up : L.pick) * 60;
  pz = { L, steps, st: -1, limit, left: limit, miss: 0, n: 0, total: steps.flat().length, done: [], on: false, mood: 0, moodT: 0 };
  $('msg').innerHTML = `<b>${L.name}</b><span>${L.yabai ? `形は見えない！まちがえると${YABAI_MINUS}秒へる！` : L.shape ? 'ピースを正しい場所へ！' : '形は見えない！場所を思い出そう！'}</span>`;
  say(L.yabai ? 'yabai' : 'start'); step(true);
}
function step(first) {
  pz.st++; const ps = pz.steps[pz.st], L = pz.L;
  pz.bone = !!ps[0].bone; if (pz.st && !pz.steps[pz.st - 1][0].bone && pz.bone) pz.done = [];   // やばいレベル：臓器が おわったら 骨へ
  pz.ps = shuffle(ps).map(p => ({ p, miss: 0, in: 1, from: null }));
  pz.on = true;
  const all = L.yabai ? PARTS.filter(p => !!p.bone === pz.bone) : ps;
  lookAt(boxOf(all), 'board', 1.12, first); trayLayout(); if (!first) sfx.fly(); info();
}
function info() { $('info').textContent = `残り ${clock(pz.left)}`; $('info').className = pz.left <= HURRY ? 'hurry' : ''; }
// おき場に、ピースを いちばん 大きく ならべられる 列の 数を さがす
function trayLayout() {
  const r = $('tray').getBoundingClientRect(), n = pz.ps.length; let best = 0; if (!r.width) return;
  for (let c = 1; c <= n; c++) { const rows = Math.ceil(n / c), w = (r.width - 12) / c, h = (r.height - 12) / rows, k = Math.min(w, h * 1.05); if (k > best) { best = k; pz.grid = { c, rows, w, h }; } }
  const { c, rows, w, h } = pz.grid;
  pz.ps.forEach((a, i) => { const row = Math.floor(i / c), wide = row === rows - 1 ? (r.width - 12) / (n - c * (rows - 1)) : w; a.slot = [r.left + 6 + wide * (i % c + .5), r.top + 7 + h * (row + .5)]; });
  pz.grid.name = Math.min(19, Math.max(12, w * .16));
}
// おき場での 大きさ
function trayScale(p) { const s = spot(p), G = pz.grid; return Math.min((G.w - 16) / s.w, (G.h - 14 - G.name) / s.h, (goal ? goal.s : cam.s) * 1.3); }
function react(m) { pz.mood = m; pz.moodT = .8; }
function drop() {
  const a = drag.a, b = $('board').getBoundingClientRect(), t = $('tray').getBoundingClientRect(), x = drag.x, y = drag.y; a.from = [x, y, drag.s]; a.in = 0; drag = null;
  // おなじ 名前の ピースは、左右 どちらに はめても いい
  let hit = null, bd = 1e9;
  for (const q of pz.ps) if (!q.done && keyOf(q.p) === keyOf(a.p)) {
    const s = spot(q.p), d = Math.hypot(x - sx(s.x), y - sy(s.y)), reach = Math.max(pz.L.shape ? 38 : 34, Math.min(110, Math.min(s.w, s.h) * cam.s * .5)) * SNAP;
    if (d < reach && d < bd) { bd = d; hit = q; }
  }
  if (hit) {
    if (hit !== a) [a.p, hit.p] = [hit.p, a.p];
    a.done = true; pz.done.push(a.p); pz.n++; react(1); sfx.snap(pz.ps.filter(q => q.done).length); say('p_' + keyOf(a.p), .05);
    const s = spot(a.p); burst(sx(s.x), sy(s.y), 16);
    $('msg').innerHTML = `<b>${ruby(a.p)}</b><span>${a.p.fact}</span>`;
    if (pz.ps.every(q => q.done)) { pz.on = pz.st + 1 < pz.steps.length; pz.on ? later(.75, () => { if (pz && scr === 'puzzle' && pz.left > 0) step(); }) : later(.8, complete); }
  } else if (x > t.left && y > t.top || !(x > b.left - 20 && x < b.right + 20 && y > b.top - 30)) sfx.back();   // おき場に もどしただけ
  else {                                                                        // ブッブー！ もとの 場所に スッと もどる
    a.miss++; pz.miss++; sfx.buzz(); say('ng', .1); react(2); pz.shake = 1;
    if (pz.L.yabai) { pz.left -= YABAI_MINUS; float(`-${YABAI_MINUS}秒`, x, y); }
  }
}
function timeUp() {
  pz.on = false; drag = null; run++; show('result'); pz.lost = true; sfx.buzz(); say('up', .4);
  $('resHead').textContent = '時間切れ！'; $('resTime').textContent = pz.n ? `${pz.total}個のうち${pz.n}個はめた！おしい！` : 'もう一回やってみよう！'; $('resNew').innerHTML = ''; $('resTip').hidden = true;
  $('again').textContent = 'もう一回！'; $('again').onclick = () => start(level);
  lookAt(whole(), 'resBody', 1.12);
}
// ----- コンプリート -----
function complete() {
  const L = pz.L, used = pz.limit - pz.left;
  save.lv[level] = (save.lv[level] || 0) + 1; save.body[body().id] = 1;
  if (!save.best[level] || used < save.best[level]) save.best[level] = used;
  if (!pz.miss) save.nomiss = 1; if (used <= pz.limit / 2) save.fast = 1;
  const last = level === LEVELS.length - 1;
  if (up) { save.step = last ? 0 : level + 1; if (last) save.master = 1; }
  const got = SEALS.filter(s => !save.seal[s.id] && s.if(save)); got.forEach(s => { save.seal[s.id] = 1; });
  // まだ 出ていない 豆知識を さきに 出す
  const ok = MAME.map((m, i) => i).filter(i => L.kind === 'x' || MAME[i][0] === L.kind), fresh = ok.filter(i => !save.mame[i]), tip = pick(fresh.length ? fresh : ok); save.mame[tip] = 1;
  store(); show('result'); pz.won = true; pz.dance = 0;
  $('resHead').textContent = 'コンプリート！';
  $('resTime').textContent = `${L.name}　${clock(used)}でクリア！${pz.miss ? '' : 'まちがい0！'}`;
  $('resNew').innerHTML = got.map(s => `<div><canvas width="180" height="180"></canvas>${s.name}</div>`).join('');
  $('resNew').querySelectorAll('canvas').forEach((c, i) => paintArt(c, got[i], true));
  $('resTip').hidden = false; $('resTip').querySelector('p').textContent = MAME[tip][1];
  const more = up && !last;
  $('again').innerHTML = more ? `次のレベルへ！<small>${LEVELS[level + 1].name}</small>` : up ? '最初から！' : 'もう一回！';
  $('again').onclick = () => start(more ? level + 1 : up ? 0 : level);
  lookAt(whole(), 'resBody', 1.12);
  sfx.fanfare(); say(up && last ? 'all' : 'comp', .15); kira(KIRA);
  if (got.length) later(up && last ? 2.6 : 1.5, () => { sfx.seal(); say('seal', .1); });
}

// ===== ステッカーと 豆知識 =====
// 丸い ステッカーの 絵を かく。ピースは 白い ふちつき
const artCache = {};
function paintArt(c, s, on) {
  const x = c.getContext('2d'), n = c.width, k = n / 180; x.scale(k, k);
  if (on) { x.fillStyle = '#fff'; x.beginPath(); x.arc(90, 90, 88, 0, 7); x.fill(); x.fillStyle = s.c; x.beginPath(); x.arc(90, 90, 79, 0, 7); x.fill(); x.save(); x.clip(); x.strokeStyle = '#ffffff70'; x.lineWidth = 12; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(90, 90); x.lineTo(90 + 120 * Math.cos(i * .785 + .2), 90 + 120 * Math.sin(i * .785 + .2)); x.stroke(); } x.restore(); }
  const b = BODIES[s.body ?? 1], y = canvasOf(180, 180), g2 = y.getContext('2d');
  if (s.body !== undefined) {
    // 顔の ステッカー
    const h = scaleOf(b, 'head'); g2.translate(90, 92); g2.scale(.56 / h[0], .56 / h[1]); g2.translate(0, -(222 - 112 * h[1]));
    g2.beginPath(); g2.rect(-300, -300, 600, 522 + 14); g2.save(); g2.clip(); drawBody(g2, b); if (s.bone) { drawPart(g2, b, PART.ago); drawPart(g2, b, PART.atama); } else { drawFace(g2, b, null, 1, false); drawPart(g2, b, PART.nou); } g2.restore();
  } else {
    const ps = s.art.map(i => PART[i]), a = Math.min(...ps.map(p => p.box[0])), t = Math.min(...ps.map(p => p.box[1])), r = Math.max(...ps.map(p => p.box[2])), d = Math.max(...ps.map(p => p.box[3])), z = Math.min(124 / (r - a), 118 / (d - t), 1.9);
    g2.translate(90, 90); g2.scale(z, z); g2.translate(-(a + r) / 2, -(t + d) / 2); ps.forEach(p => { p.draw(g2); drawPartFace(g2, p, false, true); });
  }
  // 白い ふち
  const w = canvasOf(180, 180), g3 = w.getContext('2d'); g3.drawImage(y, 0, 0); g3.globalCompositeOperation = 'source-in'; g3.fillStyle = on ? '#fff' : INK; g3.fillRect(0, 0, 180, 180);
  if (on) for (let i = 0; i < 16; i++) x.drawImage(w, 5 * Math.cos(i * .393), 5 * Math.sin(i * .393));
  x.drawImage(y, 0, 0);
}
let tab = 's';
function book(t = tab) {
  run++; tab = t; show('book'); $('tabS').setAttribute('aria-pressed', t === 's'); $('tabF').setAttribute('aria-pressed', t === 'f');
  const P1 = $('page'); P1.className = t === 's' ? 'seals' : 'facts'; P1.scrollTop = 0;
  if (t === 's') {
    $('info').textContent = `${SEALS.filter(s => save.seal[s.id]).length}/${SEALS.length}`;
    P1.innerHTML = SEALS.map(s => `<div class="${save.seal[s.id] ? '' : 'no'}">${save.seal[s.id] ? '<canvas width="240" height="240"></canvas>' : '<b>？</b>'}<span>${s.name}</span></div>`).join('');
    const got = SEALS.filter(s => save.seal[s.id]); P1.querySelectorAll('canvas').forEach((c, i) => paintArt(c, got[i], true));
  } else {
    $('info').textContent = `${MAME.filter((m, i) => save.mame[i]).length}/${MAME.length}`;
    P1.innerHTML = MAME.map((m, i) => save.mame[i] ? `<p class="${m[0]}">${m[1]}</p>` : '<p class="no">？ コンプリートすると出るよ</p>').join('');
  }
}

// ----- さわる -----
cv.onpointerdown = e => {
  wake(); const x = e.clientX, y = e.clientY;
  if (scr === 'title' || scr === 'result' && pz && pz.won) { if (scr === 'title') { hop = 1; sfx.snap(rnd(9)); } else kira(24); return; }
  if (scr !== 'puzzle' || drag || !pz.on) return;
  let best = null, bd = 1e9;
  for (const a of pz.ps) if (!a.done) { const d = Math.max(Math.abs(x - a.slot[0]) / pz.grid.w, Math.abs(y - a.slot[1]) / pz.grid.h); if (d < .58 && d < bd) { bd = d; best = a; } }
  if (!best) return;
  const lift = e.pointerType === 'mouse' ? 0 : 40;                                // 指で かくれないように、すこし 上に 持つ
  drag = { a: best, id: e.pointerId, lift, x, y: y - lift, s: trayScale(best.p), t: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (_) { /* なくても うごく */ }
  sfx.pick();
};
cv.onpointermove = e => { if (drag && e.pointerId === drag.id) { drag.x = e.clientX; drag.y = e.clientY - drag.lift; } };
cv.onpointerup = e => { if (drag && e.pointerId === drag.id) drop(); };
cv.onpointercancel = e => { if (drag && e.pointerId === drag.id) { drag.a.from = [drag.x, drag.y, drag.s]; drag.a.in = 0; drag = null; } };

$('goUp').onclick = () => { up = true; start(save.step); };
$('goPick').onclick = () => { wake(); sfx.tap(); levels(); };
$('goBook').onclick = () => { wake(); sfx.tap(); book('s'); };
$('tabS').onclick = () => { sfx.tap(); book('s'); };
$('tabF').onclick = () => { sfx.tap(); book('f'); };
$('toTitle').onclick = $('other').onclick = () => { sfx.tap(); title(); };
const muteLook = () => $('mute').setAttribute('aria-pressed', save.mute);
$('mute').onclick = () => { save.mute = !save.mute; store(); muteLook(); wake(); if (out) out.gain.value = save.mute ? 0 : 1; };
muteLook();
document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

// ===== 絵を かく =====
let bits = [], floats = [];
function kira(n) {
  if (calm) n = Math.round(n / 5);
  for (let i = 0; i < n; i++) bits.push({ x: Math.random() * W, y: -20 - Math.random() * H * (n > 50 ? 1.6 : .3), vx: 0, vy: H * (.4 + Math.random() * .5), a: 0, s: 7 + Math.random() * 13, r: Math.random() * 6, c: pick(['#ffd43b', '#fff3b0', '#fff', '#ffd43b', '#ff8fb1', '#8fd8ff']), l: 9 });
}
function burst(x, y, n) { if (calm) return; for (let i = 0; i < n; i++) { const a = i / n * 6.28, v = 130 + Math.random() * 160; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: 300, s: 6 + Math.random() * 7, r: 0, c: pick(['#ffd43b', '#fff']), l: .6 }); } }
const float = (s, x, y) => floats.push({ s, x, y, t: 0 });
function text(s, x, y, size, col = '#fff', edge = INK, w = size * .3) {
  g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  if (edge) { g.lineWidth = w; g.strokeStyle = edge; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y);
}
function star(x, y, r, rot) { g.beginPath(); for (let i = 0; i < 8; i++) { const a = rot + i * .785, q = i % 2 ? r * .38 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }

function drawBack() {
  g.fillStyle = BG; g.fillRect(0, 0, W, H);
  // 背景の もよう：しんぱんの ＋
  g.strokeStyle = '#2aab9e'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath();
  for (let y = 40, r = 0; y < H + 40; y += 92, r++) for (let x = r % 2 ? 60 : 6; x < W + 40; x += 108) { g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.moveTo(x, y - 10); g.lineTo(x, y + 10); }
  g.stroke();
}
// 体と、はまった ピースを かく。holes＝まだ はまっていない 場所
function drawMan(b, parts, holes, pose, mood, jump = 0) {
  const blink = time % 3.4 < .12;
  g.save(); g.translate(W / 2, H / 2 - jump); g.scale(cam.s, cam.s); g.translate(-cam.x, -cam.y);
  drawBody(g, b, pose);
  const skull = parts.some(p => p.id === 'atama') || holes.some(p => p.id === 'atama');
  if (!skull) drawFace(g, b, pose, mood, blink, false);
  for (const p of holes) inGroup(g, b, p.group, p.side, pose, () => stamp(g, p, p.hole));
  for (const p of [...parts].sort((x, y) => x.z - y.z)) inGroup(g, b, p.group, p.side, pose, () => { p.draw(g); drawPartFace(g, p, blink, mood === 1); });
  if (skull) drawFace(g, b, pose, mood, blink, true);
  g.restore();
}
const ORGANS = PARTS.filter(p => !p.bone), BONES = PARTS.filter(p => p.bone);
// おどる ポーズ
const dance = t => { const a = Math.sin(t * 7), c = Math.sin(t * 3.5); return { arm: [-1.55 + a * .5, 1.55 + a * .5], leg: [Math.min(0, a) * .32, Math.max(0, a) * .32], head: [c * .1] }; };

// ピースを 1つ、画面の (x, y) に かく
function drawPiece(p, x, y, s, lift) {
  const o = spot(p);
  if (lift) { g.save(); g.translate(x, y + 9); g.scale(s * o.kx, s * o.ky); g.translate(-o.cx, -o.cy); g.globalAlpha = .28; g.filter = 'none'; stamp(g, p, shadowOf(p)); g.restore(); }
  g.save(); g.translate(x, y); g.scale(s * o.kx, s * o.ky); g.translate(-o.cx, -o.cy); p.draw(g); g.restore();
}
function shadowOf(p) { if (!p.dark) { p.dark = canvasOf(p.white.width, p.white.height); const x = p.dark.getContext('2d'); x.drawImage(p.white, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = INK; x.fillRect(0, 0, p.dark.width, p.dark.height); } return p.dark; }

function drawPuzzle(dt) {
  const b = body(), L = pz.L; pz.moodT -= dt; if (pz.moodT <= 0) pz.mood = 0; pz.shake = Math.max(0, (pz.shake || 0) - dt * 2.4);
  const open = pz.ps.filter(a => !a.done).map(a => a.p), landed = new Set(pz.ps.filter(a => a.done && a.in < 1).map(a => a.p));
  g.save(); if (!calm) g.translate(Math.sin(pz.shake * 30) * pz.shake * 9, 0);
  drawMan(b, pz.done.filter(p => !landed.has(p)), L.shape ? open : [], null, pz.mood);
  g.restore();
  // まよったり まちがえたり したら、はめる 場所が 光る
  if (drag) {
    drag.t += dt; const need = L.yabai ? YABAI_MISS : L.shape ? 1 : HINT_MISS, wait = L.yabai ? 1e9 : L.shape ? HOLD_WAIT : HOLD_WAIT2;
    if (drag.a.miss >= need || drag.t > wait) {
      g.save(); g.translate(W / 2, H / 2); g.scale(cam.s, cam.s); g.translate(-cam.x, -cam.y); g.globalAlpha = .55 + .35 * Math.sin(time * 9);
      for (const p of open) if (keyOf(p) === keyOf(drag.a.p)) inGroup(g, b, p.group, p.side, null, () => stamp(g, p, glowOf(p)));
      g.restore();
    }
  }
  // おき場
  const r = $('tray').getBoundingClientRect(), G = pz.grid;
  g.fillStyle = '#fff6df'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.roundRect(r.left - (r.left ? 0 : 4), r.top, r.width + 8, r.height + 40, 24); g.fill(); g.stroke();
  const flying = [];
  for (const a of pz.ps) {
    if (drag && drag.a === a) { text(a.p.name, a.slot[0], a.slot[1] + G.h / 2 - G.name * .8, fit(a.p.name, G), '#b9a58a', null); continue; }
    a.in = Math.min(1, a.in + dt * (calm ? 99 : a.done ? 9 : 6));
    if (a.done) { if (a.in < 1) flying.push(a); continue; }
    text(a.p.name, a.slot[0], a.slot[1] + G.h / 2 - G.name * .8, fit(a.p.name, G), INK, null);
    if (a.in < 1) flying.push(a); else drawPiece(a.p, a.slot[0], a.slot[1] - G.name * .6, trayScale(a.p));
  }
  for (const a of flying) {                          // はまる とき、もどる とき
    const k = 1 - (1 - a.in) ** 3, o = spot(a.p), to = a.done ? [sx(o.x), sy(o.y), cam.s] : [a.slot[0], a.slot[1] - G.name * .6, trayScale(a.p)], f = a.from || to;
    drawPiece(a.p, f[0] + (to[0] - f[0]) * k, f[1] + (to[1] - f[1]) * k, f[2] + (to[2] - f[2]) * k);
  }
  if (drag) { drag.s += (cam.s - drag.s) * (1 - Math.exp(-dt * 16)); drawPiece(drag.a.p, drag.x, drag.y, drag.s * 1.04, true); }
}
const fit = (n, G) => Math.min(G.name, (G.w - 6) / n.length);
function glowOf(p) { if (!p.glow) { const m = 14, c = p.glow = canvasOf(p.white.width, p.white.height), x = c.getContext('2d'); x.drawImage(p.white, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffe95c'; x.fillRect(0, 0, c.width, c.height); } return p.glow; }

let lastSec = 0;
function clockTick(dt) {
  if (!pz.on) return;
  pz.left -= dt; const s = Math.ceil(pz.left); if (s === lastSec) return;
  lastSec = s; info(); if (s === HURRY && pz.limit > HURRY) say('min1'); if (s <= 10 && s > 0) sfx.tick();
  if (pz.left <= 0) timeUp();
}
function draw(dt) {
  if (goal) { const k = calm ? 1 : 1 - Math.exp(-dt * CAMERA); for (const a in cam) cam[a] += (goal[a] - cam[a]) * k; }
  g.setTransform(D, 0, 0, D, 0, 0); drawBack(); hop = Math.max(0, hop - dt * 1.6);
  if (scr === 'title') {
    const t = calm ? 0 : time, sw = Math.sin(t * 2.2);
    const x = Math.floor(t / 4) % 2;                // 臓器と 骨が かわりばんこに 見える
    drawMan(body(), x ? BONES : ORGANS, [], { arm: [-.12 - Math.max(0, sw) * .1 - hop * 1.7, .12 + Math.max(0, -sw) * .1 + hop * 1.7], leg: [0, 0], head: [sw * .05] }, hop ? 1 : 0, calm ? 0 : Math.abs(Math.sin(hop * 6.28)) * 26);
  } else if (scr === 'puzzle') { clockTick(dt); if (scr === 'puzzle') drawPuzzle(dt); }
  if (scr === 'result' && pz) {
    if (pz.won) { pz.dance += dt; drawMan(body(), pz.done, [], calm ? { arm: [-1.6, 1.6], leg: [0, 0], head: [0] } : dance(pz.dance), 1, calm ? 0 : Math.abs(Math.sin(pz.dance * 7)) * 12); }
    else drawMan(body(), pz.done, [], null, 2);
  }
  bits = bits.filter(b => (b.l -= dt) > 0 && b.y < H + 30);
  for (const b of bits) { b.vy += b.a * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += dt * 3; g.globalAlpha = Math.min(1, b.l * 3); g.fillStyle = b.c; star(b.x, b.y, b.s, b.r); }
  g.globalAlpha = 1;
  floats = floats.filter(f => (f.t += dt) < 1.1); for (const f of floats) { g.globalAlpha = Math.min(1, (1.1 - f.t) * 3); text(f.s, f.x, f.y - f.t * 50, 34, '#ff5a5f', '#fff', 9); } g.globalAlpha = 1;
}
let prev = 0;
function loop(t) { const dt = Math.min(.05, (t - prev) / 1000 || 0); prev = t; time += dt; draw(dt); requestAnimationFrame(loop); }

measure(); title(); size(); addEventListener('resize', size);
if (document.fonts) document.fonts.ready.then(() => { aim(); });
requestAnimationFrame(loop);
}
