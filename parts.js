'use strict';
// 人体パズルの 絵：体、臓器、骨
// 体は 前から 見た 向き。だから 画面の 右が、体の 左がわ（心臓の 先や 胃は 画面の 右より）
// まんなかが x=0。y は 頭の てっぺんが 0、足の 先が 1000 くらい

const INK = '#2a1a3a';
const P = {};                                     // 形の 文字 → Path2D（1回だけ 作る）
const path = d => typeof d === 'string' ? P[d] || (P[d] = new Path2D(d)) : d;
// 左右 反対の 絵を かく
const flip = (g, f) => { g.save(); g.scale(-1, 1); f(); g.restore(); };
const both = (g, f) => { f(); flip(g, f); };
const circle = (x, y, r, r2 = r) => { const p = new Path2D(); p.ellipse(x, y, r, r2, 0, 0, 7); return p; };
const LW = 3;                                     // ふちの 太さ
// ふちつきの 形
function shape(g, d, c, lw = LW) { const p = path(d); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = lw * 2; g.stroke(p); g.fillStyle = c; g.fill(p); }
// 形の 内がわだけに かく（影や つや）
function inside(g, d, f) { g.save(); g.clip(path(d)); f(); g.restore(); }
function line(g, d, c, w) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(path(d)); }
// ふちつきの くだ
function tube(g, d, w, c, light, lw = LW) { line(g, d, INK, w + lw * 2); line(g, d, c, w); if (light) { g.save(); g.translate(-w * .16, -w * .16); line(g, d, light, w * .28); g.restore(); } }

// ----- 臓器 -----
const lungR = 'M-27 270C-35 254-53 256-65 276C-89 312-101 360-101 396C-101 409-89 404-73 394C-57 384-37 384-23 391C-14 394-13 380-14 366C-16 330-20 298-27 270Z';
const lungL = 'M29 270C37 254 55 256 67 276C91 312 103 360 103 398C103 411 91 408 77 400C67 394 57 392 51 396C44 398 42 388 46 378C50 364 42 352 32 346C20 340 18 326 20 312C22 296 25 282 29 270Z';
const heart = 'M-14 334C-20 354-8 378 14 390C30 400 46 408 53 399C66 380 64 348 48 332C36 318 4 316-14 334Z';
const liver = 'M-100 408C-94 390-60 385-30 391C0 395 30 397 54 403C63 408 56 417 43 421C12 432-12 441-33 457C-54 473-84 480-96 467C-107 453-106 426-100 408Z';
const stomach = 'M22 396C28 403 35 404 37 397C42 380 68 375 82 392C96 411 92 441 75 462C58 480 28 486 4 477C-10 472-16 463-12 453C-5 444 6 451 16 451C32 449 40 436 36 421C33 414 26 412 16 407Z';
const brain = 'M0 24C8 8 32 6 41 17C59 12 76 28 73 45C86 56 84 78 71 84C69 101 50 109 38 102C28 113 8 111 0 102C-8 111-28 113-38 102C-50 109-69 101-71 84C-84 78-86 56-73 45C-76 28-59 12-41 17C-32 6-8 8 0 24Z';
const kidney = 'M67 432C85 430 94 448 92 468C90 490 78 502 65 498C52 493 54 481 59 472C62 464 59 457 54 450C49 441 56 433 67 432Z';
const spleen = 'M88 390C103 385 112 402 110 422C108 441 95 450 86 442C92 430 81 421 85 411C80 402 81 394 88 390Z';
const pancreas = 'M-31 453C-27 440-10 442 4 446C24 446 50 433 77 422C90 418 92 431 82 439C61 455 35 465 12 467C2 481-12 489-23 483C-33 476-35 463-31 453Z';
const gall = 'M-36 438C-26 444-25 460-29 471C-34 486-53 485-53 469C-53 456-45 438-36 438Z';
const bladder = 'M0 578C24 576 36 590 31 604C27 617 12 618 6 627H-6C-12 618-27 617-31 604C-36 590-24 576 0 578Z';
const colon = 'M-80 570V502C-80 484-66 484-50 490C-20 500 24 500 54 488C70 480 87 478 87 498V546C87 568 70 574 50 574C26 574 8 570 5 586V608';
const bowel = 'M-34 509C-56 508-60 524-44 526C-26 528-22 514-4 518C16 523 24 511 44 514C64 517 64 534 46 534C28 534 22 526 4 532C-14 538-24 530-42 536C-60 542-54 558-38 556C-20 554-14 544 4 550C22 555 32 548 50 552';

// ----- 骨 -----
const B1 = '#fffaf0', B2 = '#e2d3bd';             // 骨の 色と 影の 色
const skull = 'M0 9C56 9 88 46 85 92C85 112 80 122 75 134C72 146 61 150 51 152C47 166 41 175 28 177H-28C-41 175-47 166-51 152C-61 150-72 146-75 134C-80 122-85 112-85 92C-88 46-56 9 0 9Z';
const jaw = 'M-71 142C-72 176-54 215-23 219H23C54 215 72 176 71 142C66 134 57 138 56 150C52 172 44 183 30 184H-30C-44 183-52 172-56 150C-57 138-66 134-71 142Z';
const hip = 'M12 522C28 498 70 486 98 505C108 520 95 546 80 559C88 576 80 592 65 601C57 622 34 630 25 615C20 604 8 606 0 606V588C14 588 27 584 29 570C30 552 14 542 12 522Z';
const sacrum = 'M-21 516H21C20 546 9 562 4 578C2 584-2 584-4 578C-9 562-20 546-21 516Z';
const blade = 'M66 280L112 265C125 262 130 276 118 284L108 291C104 318 94 346 86 353C75 341 66 310 66 280Z';
const sternum = 'M-15 270C-8 275 8 275 15 270C17 280 12 288 8 292C12 310 12 334 7 350C5 358 2 368 0 368C-2 368-5 358-7 350C-12 334-12 310-8 292C-12 288-17 280-15 270Z';
// 長い 骨：両はしが まるい。r は はしの 大きさ、gap は まるの はなれ具合
function long(g, x1, y1, x2, y2, w, r1, r2, c = B1) {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2, cx = Math.cos(a), cy = Math.sin(a), p = new Path2D(), k = .62;
  for (const [x, y, r] of [[x1, y1, r1], [x2, y2, r2]]) for (const s of [-1, 1]) { const q = [x + cx * r * k * s, y + cy * r * k * s]; p.moveTo(q[0] + r * .72, q[1]); p.arc(q[0], q[1], r * .72, 0, 7); }
  const s = new Path2D(); s.moveTo(x1, y1); s.lineTo(x2, y2);
  g.lineCap = 'butt'; g.strokeStyle = INK; g.lineWidth = LW * 2; g.stroke(p); g.lineWidth = w + LW * 2; g.stroke(s);
  g.fillStyle = c; g.fill(p); g.strokeStyle = c; g.lineWidth = w; g.stroke(s);
  const t = new Path2D(); t.moveTo(x1 + cx * w * .28, y1 + cy * w * .28); t.lineTo(x2 + cx * w * .28, y2 + cy * w * .28); g.strokeStyle = B2; g.lineWidth = w * .3; g.stroke(t);
}
// 手と 足の 小さな 骨。[はじめ, おわり, 太さ] の ならび
const bits5 = (g, a) => { for (const pass of [0, 1]) for (const [x1, y1, x2, y2, w] of a) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineCap = 'round'; g.strokeStyle = pass ? B1 : INK; g.lineWidth = w + (pass ? 0 : 4.4); g.stroke(); } };
function ray(x, y, ang, lens, w) { const o = [], c = Math.cos(ang), s = Math.sin(ang); let d = 0; for (const l of lens) { o.push([x + c * (d + w / 2), y + s * (d + w / 2), x + c * (d + l - w / 2), y + s * (d + l - w / 2), w]); d += l + 2.6; w *= .9; } return o; }
const local = (g, x, y, a, f) => { g.save(); g.translate(x, y); g.rotate(a); f(); g.restore(); };
// 手：親指は 外がわ（手のひらが 前の とき）
const HAND = [...ray(9, 13, .55, [16, 13, 11], 7.5), ...ray(8, 21, 1.32, [24, 15, 11, 8], 6.6), ...ray(2, 23, 1.52, [25, 16, 12, 8], 6.8), ...ray(-4, 22, 1.72, [23, 15, 11, 8], 6.4), ...ray(-10, 19, 1.95, [20, 12, 9, 7], 6)];
const CARP = [[-8, 6, 4.6], [-1, 4, 4.8], [6, 5, 5], [-9, 13, 4.4], [-2.5, 13, 4.8], [4.5, 13, 4.6], [10, 10, 4], [-4, 8.5, 3.4]];
// 足：親指は 内がわ
const FOOT = [...ray(-9, 28, 1.62, [17, 11, 9], 9), ...ray(-1, 29, 1.5, [17, 8, 5, 4], 6), ...ray(6, 28, 1.38, [16, 7, 5, 4], 5.8), ...ray(12, 26, 1.25, [15, 7, 4, 4], 5.6), ...ray(17, 22, 1.1, [14, 6, 4, 4], 5.6)];

const ribW = [44, 63, 76, 85, 91, 95, 97, 96, 91, 82, 68, 50];
function ribs(g) {
  both(g, () => {
    // 背中がわ
    ribW.forEach((w, i) => { const y = 268 + i * 13; tube(g, `M9 ${y}C${w * .5} ${y - 9} ${w} ${y - 2} ${w} ${y + (i > 9 ? 17 : 22)}`, 5.5, B2, 0, 2); });
  });
  both(g, () => {
    // おなかがわ。1〜7番は 胸の まんなかの 骨に、8〜10番は 上の あばらに つながる
    for (let i = 9; i >= 0; i--) {
      const w = ribW[i], y = 268 + i * 13 + 22, e = i < 7 ? [9, 280 + i * 11.5] : [[24, 372], [36, 387], [50, 402]][i - 7];
      if (i >= 7) tube(g, `M${e[0]} ${e[1]}L${[9, 24, 36][i - 7]} ${[352, 372, 387][i - 7]}`, 5.5, '#cfe6ee', 0, 2);
      tube(g, `M${w} ${y}C${w} ${y + 22} ${w * .6} ${y + 20} ${e[0]} ${e[1]}`, 7, B1, 0, 2.2);
      line(g, `M${e[0]} ${e[1]}L${e[0] + (i < 7 ? 9 : 5)} ${e[1] + (i < 7 ? 4 + i * .6 : 3)}`, '#cfe6ee', 7);   // やわらかい 骨（軟骨）
    }
  });
  shape(g, sternum, B1, 2.4); line(g, 'M-8 292H8', B2, 2.4);
}
function spine(g) {
  // 首 7こ、胸 12こ、腰 5こ。本当の 数と 同じ
  let y = 199;
  for (let i = 0; i < 24; i++) {
    const [h, w] = i < 7 ? [9.6, 21 + i * .6] : i < 19 ? [13, 23 + (i - 7) * .7] : [20, 34 + (i - 19) * 1.6];
    const t = new Path2D(); t.roundRect(-w / 2 - (i < 19 ? 5 : 8), y + h * .32, w + (i < 19 ? 10 : 16), h * .36, h * .18); shape(g, t, B2, 1.8);
    const p = new Path2D(); p.roundRect(-w / 2, y + 1.2, w, h - 2.4, 3.5); shape(g, p, B1, 1.8);
    y += h;
  }
}

// ----- ピース -----
// id, name 名前, yomi よみかた, fact ひとこと, z 重なる 順（大きいほど 手前）, face 顔の 場所 [x, y, 大きさ]
// pair：左右 同じ 形。どちらに はめても いい。left は 画面の 左がわ
const PARTS = [
  { id: 'nou', name: '脳', yomi: 'のう', fact: '考えたり、体を動かす命令を出す', z: 5, face: [0, 72, 1.25], draw(g) {
    shape(g, brain, '#ff9ec0'); inside(g, brain, () => { g.fillStyle = '#ee7fa8'; g.beginPath(); g.ellipse(0, 122, 84, 34, 0, 0, 7); g.fill(); });
    both(g, () => { line(g, 'M14 28C28 24 28 40 42 36M58 30C66 36 58 46 68 50M50 50C56 58 70 54 72 66M12 42C18 50 28 44 32 52M42 92C52 96 60 88 58 80M16 98C24 100 28 94 34 96', '#c9517f', 3); });
    line(g, 'M0 24V54M0 92V102', '#c9517f', 3.4);
  } },
  { id: 'shokudou', name: '食道', yomi: 'しょくどう', fact: '食べた物を胃まで運ぶ', z: 1, face: null, draw(g) { tube(g, 'M11 236C15 290 15 340 13 368C12 388 18 396 27 402', 12, '#f0a070', '#ffc79c'); } },
  { id: 'kikan', name: '気管', yomi: 'きかん', fact: '息の通り道', z: 2, face: null, draw(g) {
    tube(g, 'M0 236V314C3 328 24 332 40 352M0 314C-3 330-18 334-32 356', 16, '#8fd3e8', 0); g.save(); g.setLineDash([3, 6]); g.lineCap = 'butt'; g.strokeStyle = '#d9f4fb'; g.lineWidth = 11; g.stroke(path('M0 238V312')); g.restore();
    shape(g, 'M-12 226H12L9 244H-9Z', '#6fbdd8', 2.6);
  } },
  { id: 'haiR', name: '肺', yomi: 'はい', fact: '息をすって、空気から酸素をもらう', z: 3, pair: 'hai', face: [-60, 338, 1], draw(g) { shape(g, lungR, '#ff8d92'); inside(g, lungR, () => { line(g, 'M-101 408C-80 378-40 372-10 380', '#e8697a', 12); line(g, 'M-66 288C-78 306-84 324-88 340', '#ffc2c2', 7); }); line(g, 'M-92 356C-66 364-40 368-18 382M-88 318C-60 318-40 314-20 308', '#c94862', 3); } },
  { id: 'haiL', name: '肺', yomi: 'はい', fact: '心臓がある左の肺は、少し小さい', z: 3, pair: 'hai', face: [70, 338, 1], draw(g) { shape(g, lungL, '#ff8d92'); inside(g, lungL, () => { line(g, 'M104 412C90 392 66 384 44 386', '#e8697a', 12); line(g, 'M70 288C80 304 86 322 90 340', '#ffc2c2', 7); }); line(g, 'M28 298C54 312 80 354 92 392', '#c94862', 3); } },
  { id: 'shinzou', name: '心臓', yomi: 'しんぞう', fact: 'ドクドク動いて、血を全身に送る', z: 6, face: [23, 360, 1.05], draw(g) {
    tube(g, 'M-7 340V304', 10, '#5b8df0', 0, 2.6); tube(g, 'M10 303V292M19 299V288M28 302V292', 4.5, '#ff5a5f', 0, 2.2);
    tube(g, 'M8 336C2 296 38 292 36 322', 12, '#ff5a5f', 0, 2.6); tube(g, 'M22 336C22 318 32 314 48 316', 10, '#5b8df0', 0, 2.6);
    shape(g, heart, '#f0353f'); inside(g, heart, () => { line(g, 'M-6 384C20 402 44 412 60 402', '#c01f33', 15); line(g, 'M-6 340C2 332 14 330 24 331', '#ff8a86', 6); });
  } },
  { id: 'jinzouR', name: '腎臓', yomi: 'じんぞう', fact: '血をきれいにして、おしっこを作る', z: 1, pair: 'jinzou', face: [-72, 476, .72], draw(g) { g.save(); g.translate(0, 9); flip(g, () => PART.jinzouL.draw(g)); g.restore(); } },
  { id: 'jinzouL', name: '腎臓', yomi: 'じんぞう', fact: '血をきれいにして、おしっこを作る', z: 1, pair: 'jinzou', face: [74, 466, .72], draw(g) { tube(g, 'M58 468C46 474 47 494 45 514', 6, '#ffd35c', 0, 2.6); shape(g, kidney, '#b8484f'); inside(g, kidney, () => line(g, 'M90 452C94 474 84 494 70 500', '#8d2f42', 9)); line(g, 'M64 440C74 436 80 440 83 447', '#e58385', 5); } },
  { id: 'juuni', name: '十二指腸', yomi: 'じゅうにしちょう', fact: '胃の次の道。指12本分の長さ', z: 2, face: null, draw(g) { tube(g, 'M-12 446C-32 430-50 440-50 460C-50 484-48 504-28 506C-8 508 8 502 20 490', 14, '#ff9c6e', '#ffc9a3'); } },
  { id: 'suizou', name: 'すい臓', yomi: 'すいぞう', fact: '食べ物をとかす汁を作る', z: 3, face: [4, 459, .62], draw(g) { shape(g, pancreas, '#ffc83d'); inside(g, pancreas, () => line(g, 'M-26 490C0 484 14 470 50 462L92 432', '#e59f1c', 9)); line(g, 'M30 448C44 444 56 438 68 432', '#ffe693', 4); } },
  { id: 'hizou', name: 'ひ臓', yomi: 'ひぞう', fact: '古くなった血を片づける', z: 3, face: [98, 414, .55], draw(g) { shape(g, spleen, '#9a5bd0'); inside(g, spleen, () => line(g, 'M112 404C116 430 104 448 90 450', '#7440a8', 8)); } },
  { id: 'daichou', name: '大腸', yomi: 'だいちょう', fact: '水分をすって、うんちを作る', z: 4, face: [4, 498, .8], draw(g) {
    tube(g, 'M-78 580C-76 594-62 596-58 588', 7, '#f2a07a', 0, 2.6);
    for (const [c, w] of [[INK, 29], ['#e88a64', 23]]) { g.save(); g.lineCap = 'round'; g.setLineDash([.1, 11.5]); g.strokeStyle = c; g.lineWidth = w; g.stroke(path(colon)); g.restore(); }
    line(g, colon, '#e88a64', 17); g.save(); g.translate(-3, -4); g.lineCap = 'round'; g.setLineDash([.1, 11.5]); g.strokeStyle = '#ffb896'; g.lineWidth = 8; g.stroke(path(colon)); g.restore();
  } },
  { id: 'i', name: '胃', yomi: 'い', fact: '食べた物をドロドロにとかす', z: 5, face: [60, 430, 1], draw(g) { shape(g, stomach, '#ff7f6b'); inside(g, stomach, () => line(g, 'M-14 480C30 494 80 480 98 420', '#dd5648', 14)); line(g, 'M50 392C60 386 72 390 78 400', '#ffb8a6', 6); } },
  { id: 'boukou', name: 'ぼうこう', yomi: 'ぼうこう', fact: 'おしっこをためる袋', z: 6, face: [0, 600, .8], draw(g) { shape(g, bladder, '#ffe04f'); inside(g, bladder, () => line(g, 'M-34 612C-16 622 16 622 34 612', '#e9b520', 10)); line(g, 'M-20 588C-14 584-8 583-2 583', '#fff6b8', 5); } },
  { id: 'shouchou', name: '小腸', yomi: 'しょうちょう', fact: '一番長い臓器。栄養をすいとる', z: 7, face: [0, 534, .8], draw(g) { shape(g, 'M-46 510H44C60 512 60 540 52 551C20 556-20 556-44 552C-60 546-60 514-46 510Z', '#e0708c'); tube(g, bowel, 13, '#ff9db0', '#ffced6'); } },
  { id: 'tannou', name: '胆のう', yomi: 'たんのう', fact: '油をとかす汁をためる', z: 8, face: [-41, 470, .5], draw(g) { shape(g, gall, '#5cc46a'); line(g, 'M-46 460C-45 454-42 450-39 447', '#b4efb0', 4); } },
  { id: 'kanzou', name: '肝臓', yomi: 'かんぞう', fact: '栄養をためて、毒を消す', z: 9, face: [-60, 430, 1.1], draw(g) { shape(g, liver, '#a8453a'); inside(g, liver, () => line(g, 'M-104 476C-60 486-30 456 10 434L60 416', '#7f2c2f', 13)); line(g, 'M-88 404C-76 398-60 396-46 397', '#dd8570', 6); line(g, 'M-4 397C-6 410-9 422-13 436', '#7f2c2f', 3); } },

  { id: 'atama', name: '頭がい骨', yomi: 'ずがいこつ', fact: '大事な脳を守るヘルメット', z: 7, bone: true, draw(g) {
    shape(g, skull, B1); inside(g, skull, () => { g.save(); g.setLineDash([]); line(g, 'M88 60C92 110 76 140 56 156', B2, 13); g.restore(); });
    both(g, () => { g.fillStyle = INK; g.fill(circle(35, 106, 21, 20)); g.fillStyle = '#fff'; g.fill(circle(35, 107, 6.5)); });
    g.fillStyle = INK; g.fill(path('M0 128C5 128 11 141 8 145C5 148 2 144 0 143C-2 144-5 148-8 145C-11 141-5 128 0 128Z'));
    line(g, 'M-34 162H34', INK, 2.6); line(g, 'M-26 162V174M-13 162V175M0 162V175M13 162V175M26 162V174', INK, 2.6);
  } },
  { id: 'ago', name: '下あごの骨', yomi: 'したあごのほね', fact: '口を開けたり閉じたりする', z: 6, bone: true, draw(g) { shape(g, jaw, B1); inside(g, jaw, () => line(g, 'M-40 222H40', B2, 11)); line(g, 'M-32 195H32M-26 186V195M-13 185V195M0 185V195M13 185V195M26 186V195', INK, 2.6); } },
  { id: 'sebone', name: '背骨', yomi: 'せぼね', fact: '小さな骨がつながって、体を支える', z: 2, bone: true, draw: spine },
  { id: 'rokkotsu', name: 'ろっ骨', yomi: 'ろっこつ', fact: '心臓と肺を守る。左右に12本ずつ', z: 4, bone: true, draw: ribs },
  { id: 'kotsuban', name: '骨盤', yomi: 'こつばん', fact: 'おなかの下を支える、おしりの骨', z: 3, bone: true, draw(g) {
    both(g, () => { shape(g, hip, B1); inside(g, hip, () => line(g, 'M36 512C52 500 78 498 92 512', B2, 8)); });
    shape(g, sacrum, B1, 2.6); both(g, () => { g.fillStyle = INK; for (const [y, x] of [[526, 10], [538, 8], [549, 6]]) g.fill(circle(x, y, 2.4)); g.fill(circle(45, 601, 9, 8)); }); line(g, 'M0 589V605', INK, 3);
  } },
];
const PART = {};
// 左右に ある 骨は、画面の 右がわを かいて、左がわは うら返す
const twin = (id, name, yomi, fact, z, draw) => PARTS.push({ id: id + 'L', name, yomi, fact, z, bone: true, pair: id, draw }, { id: id + 'R', name, yomi, fact, z, bone: true, pair: id, draw: g => flip(g, () => draw(g)) });
twin('sakotsu', '鎖骨', 'さこつ', '胸と肩をつなぐ', 6, g => tube(g, 'M17 270C42 256 74 278 112 262', 10, B1, 0));
twin('kenkou', '肩甲骨', 'けんこうこつ', '背中にある三角の骨', 1, g => { shape(g, blade, B1); line(g, 'M76 292L112 276', B2, 5); });
twin('jouwan', '上腕骨', 'じょうわんこつ', '肩からひじまでの骨', 5, g => long(g, 128, 288, 172, 424, 12, 12, 12));
twin('zenwan', '前腕の骨', 'ぜんわんのほね', '2本あるから、手首をくるっと回せる', 4, g => { long(g, 173, 442, 205, 552, 8, 8, 6); long(g, 187, 443, 219, 549, 8, 6.5, 9); });
twin('te', '手の骨', 'てのほね', '片手だけで27個もある', 5, g => local(g, 214, 560, -.24, () => { for (const [x, y, r] of CARP) shape(g, circle(x, y, r), B1, 1.9); bits5(g, HAND); }));
twin('momo', '大たい骨', 'だいたいこつ', '体の中で一番長い骨', 4, g => {
  line(g, 'M72 573L92 592', INK, 18); g.fillStyle = B1; long(g, 92, 596, 66, 756, 14, 9, 15);
  shape(g, circle(72, 573, 12), B1); line(g, 'M76 577L92 593', B1, 12);
});
twin('hiza', 'ひざのお皿', 'ひざのおさら', 'ひざの前を守る', 6, g => { shape(g, 'M64 760C76 758 81 768 78 777C75 786 69 791 64 792C59 791 53 786 50 777C47 768 52 758 64 760Z', B1); line(g, 'M57 770C61 767 67 767 71 770', B2, 4); });
twin('sune', 'すねの骨', 'すねのほね', '太い骨と細い骨の2本組', 3, g => { long(g, 82, 798, 79, 922, 6, 6, 6.5); long(g, 62, 790, 62, 918, 13, 15, 10); });
twin('ashi', '足の骨', 'あしのほね', '片足に26個。立つ体を支える', 4, g => local(g, 67, 934, -.12, () => {
  for (const [x, y, a, b] of [[0, 4, 13, 8], [-7, 15, 8, 5.5], [9, 15, 8, 7], [-10, 24, 5, 4], [-2, 24.5, 4.4, 4], [5, 24, 4.4, 4]]) shape(g, circle(x, y, a, b), B1, 2);
  bits5(g, FOOT);
}));
PARTS.forEach(p => { PART[p.id] = p; });

// ----- 体 -----
const TRUNK = 'M-30 206V246C-34 258-70 258-104 264C-132 270-142 290-134 312C-124 330-120 352-119 380C-119 430-114 470-119 520C-122 570-118 610-104 640H104C118 610 122 570 119 520C114 470 119 430 119 380C120 352 124 330 134 312C142 290 132 270 104 264C70 258 34 258 30 206Z';
const ARM = 'M104 264C142 260 157 284 163 310C174 350 190 390 200 428C212 470 221 512 229 554L202 566C184 524 164 482 154 442C144 402 130 370 116 330Z';
const LEG = 'M20 596L106 596C108 680 100 740 96 776C101 820 97 870 91 916C92 946 108 964 105 988C102 1006 50 1008 41 992C33 976 38 944 38 916C32 870 30 820 32 776C26 720 20 660 20 596Z';
const FINGERS = [[9, 13, .55, 46], [8, 21, 1.32, 66], [2, 23, 1.52, 69], [-4, 22, 1.72, 65], [-10, 19, 1.95, 56]];
const HEAD = 'M0 -4C62 -4 102 40 101 100C101 170 62 230 0 230C-62 230-101 170-101 100C-102 40-62 -4 0 -4Z';

// 体の 部分ごとに 大きさを かえて、赤ちゃんや 大人の 体に する
// [よこ, たて] の 倍率。基準は 子供
const BODIES = [
  { id: 'baby', name: '赤ちゃん', head: [1.24, 1.16], arm: [.78, .74], leg: [.98, .6], wear: '#fff', hair: null },
  { id: 'kid', name: '子供', head: [1, 1], arm: [1, 1], leg: [1, 1], wear: '#3d7bff', hair: '#2e2433' },
  { id: 'adult', name: '大人', head: [.84, .84], arm: [1.12, 1.14], leg: [1.06, 1.28], wear: '#ff7a3d', hair: '#7a4427' },
  { id: 'jii', name: 'おじいちゃん', head: [.88, .88], arm: [1.06, 1.06], leg: [1.02, 1.12], wear: '#4aa35a', hair: '#f4f4f8' },
];
const PIVOT = { head: [0, 222], arm: [124, 288], leg: [72, 573], trunk: [0, 400] };
const GROUP = { nou: 'head', atama: 'head', ago: 'head', jouwan: 'arm', zenwan: 'arm', te: 'arm', momo: 'leg', hiza: 'leg', sune: 'leg', ashi: 'leg' };
PARTS.forEach(p => { p.group = GROUP[p.bone && p.pair || p.id] || 'trunk'; p.side = p.bone && p.pair && p.id.endsWith('R') ? -1 : 1; });
const scaleOf = (b, k) => b[k] || [1, 1];
// 部分の 場所へ 動かして かく。pose は おどる ときの 角度 { arm: [右がめん, 左がめん], leg: [...], head: [n] }
function inGroup(g, b, k, side, pose, f) {
  const [px, py] = PIVOT[k], [a, c] = scaleOf(b, k), r = pose && pose[k] ? pose[k][side < 0 ? 1 : 0] : 0;
  g.save(); g.translate(px * side, py); g.rotate(r); g.scale(a, c); g.translate(-px * side, -py); f(); g.restore();
}
function drawPart(g, b, p, pose) { inGroup(g, b, p.group, p.side, pose, () => p.draw(g)); }

function bodyPass(g, b, pose, c, e, wear) {       // e だけ 太らせて かく（ふちの ため）
  const fill = d => { g.fillStyle = g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; if (e) { g.lineWidth = e * 2; g.stroke(path(d)); } g.fill(path(d)); };
  for (const s of [1, -1]) {
    const m = f => { if (s < 0) g.scale(-1, 1); f(); };
    inGroup(g, b, 'arm', s, pose, () => m(() => {
      fill(ARM);
      local(g, 214, 560, -.24, () => { g.lineCap = 'round'; g.lineWidth = 34 + e * 2; g.stroke(path('M0 2L0 20')); g.lineWidth = 14.5 + e * 2; for (const [x, y, a, l] of FINGERS) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
    }));
    inGroup(g, b, 'leg', s, pose, () => m(() => { fill(LEG); if (wear) inside(g, LEG, () => { g.fillStyle = b.wear; g.fillRect(0, 590, 130, 130); g.fillStyle = INK; g.fillRect(0, 718, 130, 4.5); }); }));
  }
  fill(TRUNK);
  if (wear) inside(g, TRUNK, () => { g.fillStyle = b.wear; g.beginPath(); g.moveTo(-140, 632); g.quadraticCurveTo(0, 648, 140, 632); g.lineTo(140, 700); g.lineTo(-140, 700); g.fill(); });
  inGroup(g, b, 'head', 1, pose, () => { fill(HEAD); both(g, () => { g.beginPath(); g.ellipse(99, 134, 14 + e, 20 + e, 0, 0, 7); g.fill(); }); });
}
// うしろ髪。頭より すこし 外に はみだす
const HAIR = {
  kid: 'M-106 128C-128 100-122 50-104 34L-112 10L-82 12C-66-10-50-14-38-16L-30-36L-6-20L18-40L30-20C56-18 74-6 84 10L114 6L106 34C124 54 126 100 106 128Z',
  adult: 'M-104 150C-126 120-126 60-104 26C-84-8-50-24-18-22C20-40 74-22 100 14C126 50 126 120 104 150Z',
};
function drawBody(g, b, pose) {
  if (HAIR[b.id]) inGroup(g, b, 'head', 1, pose, () => shape(g, HAIR[b.id], b.hair, 5));
  if (b.id === 'jii') inGroup(g, b, 'head', 1, pose, () => both(g, () => shape(g, 'M88 60C112 44 128 66 120 82C138 90 134 114 120 118C122 134 108 142 96 138Z', b.hair, 4.5)));
  if (b.id === 'baby') inGroup(g, b, 'head', 1, pose, () => { tube(g, 'M2 6C-4-16 10-34 24-26C34-18 24-6 16-14', 7, '#7a4427', 0, 3); });
  bodyPass(g, b, pose, INK, 5); bodyPass(g, b, pose, '#ffdcbc', 0, true);
}
// 顔。mood： 0 ふつう、1 うれしい、2 ブッブー。骨の ときは めがねと ひげだけ
function drawFace(g, b, pose, mood, blink, onlyExtra) {
  inGroup(g, b, 'head', 1, pose, () => {
    if (!onlyExtra) {
      both(g, () => { g.fillStyle = '#ff9e8f88'; g.fill(circle(64, 170, 15, 10)); });
      both(g, () => {
        if (mood === 2) line(g, 'M46 136L28 146L46 156', INK, 5.5);
        else if (mood === 1 || blink) line(g, mood === 1 ? 'M24 150C28 138 44 138 48 150' : 'M25 147H47', INK, 5.5);
        else { g.fillStyle = INK; g.fill(circle(36, 147, b.id === 'baby' ? 11 : 9, b.id === 'baby' ? 13 : 12)); }
        if (!(mood || blink)) { g.fillStyle = '#fff'; g.fill(circle(b.id === 'baby' ? 33 : 34, 142, 3.8)); }
        if (b.id === 'adult') line(g, 'M24 126C32 120 42 120 50 125', b.hair, 6);
      });
      if (mood === 2) line(g, 'M-18 190C-10 180-4 196 4 186C10 180 14 188 18 186', INK, 5);
      else if (mood === 1) { shape(g, 'M-24 176C-10 182 10 182 24 176C24 206-24 206-24 176Z', '#c5303f', 2.5); }
      else if (b.id !== 'jii') line(g, b.id === 'baby' ? 'M-9 182C-4 190 4 190 9 182' : 'M-18 180C-10 192 10 192 18 180', INK, 5);
    }
    if (b.id === 'jii') {
      both(g, () => { const y = onlyExtra ? 106 : 147; g.strokeStyle = INK; g.lineWidth = 9; g.stroke(circle(36, y, 27)); g.strokeStyle = '#ffd43b'; g.lineWidth = 4; g.stroke(circle(36, y, 27)); });
      line(g, onlyExtra ? 'M-10 102C-4 97 4 97 10 102' : 'M-10 143C-4 138 4 138 10 143', INK, 5);
      if (!onlyExtra) both(g, () => tube(g, 'M26 114C34 108 46 109 54 114', 6, b.hair, 0, 2.6));
      if (mood !== 1 || onlyExtra) shape(g, onlyExtra ? 'M0 148C12 142 30 144 46 160C30 164 12 164 0 158C-12 164-30 164-46 160C-30 144-12 142 0 148Z' : 'M0 174C12 168 30 172 48 190C30 194 12 192 0 184C-12 192-30 194-48 190C-30 172-12 168 0 174Z', b.hair, 3);
      else both(g, () => shape(g, 'M0 170C12 162 30 166 46 178C30 182 12 180 0 176Z', b.hair, 3));
    }
  });
}

// 臓器の 顔（はまったら 出る）
function drawPartFace(g, p, blink, happy) {
  if (!p.face) return; const [x, y, k] = p.face;
  g.save(); g.translate(x, y); g.scale(k, k);
  both(g, () => { g.fillStyle = INK; if (blink) line(g, 'M6 0H14', INK, 2.6); else { g.fill(circle(10, 0, 3.6, 4.4)); g.fillStyle = '#fff'; g.fill(circle(9, -1.6, 1.4)); } });
  if (happy) { g.fillStyle = INK; g.fill(path('M-6 5H6C6 14-6 14-6 5Z')); } else line(g, 'M-4 6C-2 9 2 9 4 6', INK, 2.4);
  g.restore();
}
