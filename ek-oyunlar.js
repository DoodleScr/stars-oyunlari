// Yedi basit oyun. index.html'deki çizim araçlarını (K) kullanır; her oyun aynı arayüzü verir:
// { puan, bitti, ipucu, durum(), adim(d), ciz(), bas(x,y), oynat(x,y), birak() }
window.EK_OYUNLAR = (K) => {
const { W, T, R, sinir, ara, kutu, daire, oval, cok, cizgi, gecis, yazi, logoX, okxTR, xMadalya, ton, sevinc, Efekt } = K;
const tam = (n) => Math.floor(Math.random() * n);
const RENK = ["#ff4d5e", "#ff9f1c", "#ffd21f", "#2ecc71", "#2e9bff", "#a463f2"];
const boya = (h, k) => { const n = parseInt(h.slice(1), 16), f = (v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const zemin = (a, b) => { const c = K.c; c.fillStyle = gecis(0, K.H, a, b); c.fillRect(0, 0, W, K.H); };
// Hafif kabartmalı parlak kare
function tas(x, y, b, renk, x_logo) {
  const c = K.c, r = b * .2; kutu(x + 1, y + 1, b - 2, b - 2, r, boya(renk, -.32)); c.fillStyle = gecis(y, y + b, boya(renk, .28), renk);
  c.beginPath(); c.roundRect(x + 1, y + 1, b - 2, b - 5, r); c.fill(); kutu(x + b * .16, y + b * .1, b * .68, b * .16, b * .08, "#ffffff5c");
  if (x_logo) logoX(x + b / 2, y + b * .53, b * .46, "#0b0b0b");
}

// ================= BLOK =================
const SEKIL = ["1", "11", "111", "1111", "11111", "1/1", "1/1/1", "1/1/1/1", "11/11", "111/111/111", "10/11", "01/11", "11/10", "11/01", "111/100/100", "100/100/111", "111/010", "010/111", "110/011", "011/110", "111/111", "11/11/11", "10/10/11", "01/01/11"]
  .map((s) => s.split("/").flatMap((q, r) => [...q].flatMap((v, k) => (+v ? [[r, k]] : []))));
function Blok() {
  const N = 8, B = 46, X0 = 16, Y0 = 74, e = Efekt(), g = Array.from({ length: N }, () => Array(N).fill(null));
  let el = [], tut = null, seri = 0, t = 0, silinen = [];
  const o = { puan: 0, bitti: false, kirp: 40, ipucu: "Blokları sürükleyip tahtaya bırak. Dolan satır ve sütunlar silinir!" };
  const sigar = (p, r, k) => p.s.every(([a, b]) => r + a >= 0 && r + a < N && k + b >= 0 && k + b < N && !g[r + a][k + b]);
  const yeri = (p) => { for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) if (sigar(p, r, k)) return [r, k]; return null; };
  const parca = () => { const i = tam(RENK.length + 1); return { s: SEKIL[tam(SEKIL.length)], f: i < RENK.length ? RENK[i] : "#eef1f5", x: i === RENK.length }; };
  function dagit() { for (let d = 0; d < 60; d++) { el = [parca(), parca(), parca()]; if (el.some(yeri)) return; } }
  for (const [r, k, f] of [[7, 0, 0], [7, 1, 0], [7, 2, 4], [6, 2, 4], [7, 5, 3], [7, 6, 3], [7, 7, 3], [6, 7, 2]]) g[r][k] = { f: RENK[f] };
  dagit();
  const rafY = () => Y0 + N * B + (K.H - Y0 - N * B) / 2, kb = 23;
  const boyut = (p) => [Math.max(...p.s.map((q) => q[1])) + 1, Math.max(...p.s.map((q) => q[0])) + 1];
  const hucre = () => { const [w, h] = boyut(tut.p); return [Math.round((tut.y - 84 - h * B / 2 - Y0) / B), Math.round((tut.x - w * B / 2 - X0) / B)]; };
  o.bas = (x, y) => { if (y < Y0 + N * B) return; const i = sinir(Math.floor(x / (W / 3)), 0, 2); if (el[i]) { tut = { i, p: el[i], x, y }; ton(420, .05, "triangle", 520, .1); } };
  o.oynat = (x, y) => { if (tut) { tut.x = x; tut.y = y; } };
  o.birak = () => {
    if (!tut) return;
    const { p, i } = tut, [r, k] = hucre(); tut.p = p;
    if (sigar(p, r, k)) {
      p.s.forEach(([a, b]) => { g[r + a][k + b] = { f: p.f, x: p.x }; }); el[i] = null; o.puan += p.s.length; ton(260, .08, "triangle", 180, .18);
      const sr = [], sk = []; for (let q = 0; q < N; q++) { if (g[q].every(Boolean)) sr.push(q); if (g.every((s) => s[q])) sk.push(q); }
      const n = sr.length + sk.length;
      if (n) {
        seri++; const kaz = 10 * n * n * Math.min(5, seri); o.puan += kaz;
        for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (g[a][b] && (sr.includes(a) || sk.includes(b))) { silinen.push({ a, b, h: g[a][b], o: 1 }); e.patla(X0 + b * B + B / 2, Y0 + a * B + B / 2, [g[a][b].f, "#fff"], 4); g[a][b] = null; }
        e.yaz(`+${kaz}`, 200, Y0 + 170, 44, "#ffd21f"); if (seri > 1) e.yaz(`${seri}x SERİ!`, 200, Y0 + 215, 30); sevinc();
      } else seri = 0;
      if (el.every((q) => !q)) dagit();
      if (!el.some((q) => q && yeri(q))) { o.son = 1.2; e.yaz("YER KALMADI!", 200, Y0 + 190, 40); ton(200, .5, "sawtooth", 70); }
    } else ton(150, .08, "square", 110);
    tut = null;
  };
  o.adim = (d) => { t += d; e.adim(d); for (const s of silinen) s.o -= d * 4; silinen = silinen.filter((s) => s.o > 0); if (o.son && (o.son -= d) <= 0) o.bitti = true; };
  o.durum = () => (seri > 1 ? `${seri}x seri` : "Blok");
  o.ciz = () => {
    zemin("#233a78", "#141f47"); kutu(X0 - 7, Y0 - 7, N * B + 14, N * B + 14, 14, "#0e1738");
    for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) { const h = g[r][k], x = X0 + k * B, y = Y0 + r * B; if (h) tas(x, y, B, h.f, h.x); else kutu(x + 1.5, y + 1.5, B - 3, B - 3, 7, "#1b2856"); }
    for (const s of silinen) { K.c.globalAlpha = s.o; const b = B * (2 - s.o); tas(X0 + s.b * B + (B - b) / 2, Y0 + s.a * B + (B - b) / 2, b, s.h.f, s.h.x); K.c.globalAlpha = 1; }
    el.forEach((p, i) => { if (!p || tut?.i === i) return; const [w, h] = boyut(p); K.c.globalAlpha = yeri(p) ? 1 : .35; for (const [a, b] of p.s) tas(W / 3 * (i + .5) + (b - w / 2) * kb, rafY() + (a - h / 2) * kb, kb, p.f, p.x); K.c.globalAlpha = 1; });
    if (tut) { const [w, h] = boyut(tut.p), [r, k] = hucre(); if (sigar(tut.p, r, k)) for (const [a, b] of tut.p.s) kutu(X0 + (k + b) * B + 1.5, Y0 + (r + a) * B + 1.5, B - 3, B - 3, 7, "#ffffff59"); for (const [a, b] of tut.p.s) tas(tut.x + (b - w / 2) * B, tut.y - 84 + (a - h / 2) * B, B, tut.p.f, tut.p.x); }
    e.ciz();
  };
  return o;
}

// ================= ÜÇLÜ =================
function mucevher(x, y, b, t) {
  const c = K.c, f = ["#eef1f5", ...RENK][t], n = [4, 40, 3, 6, 4, 5][t] ?? 6, r = b * .42;
  if (t === 0) { kutu(x - r, y - r, r * 2, r * 2, b * .2, "#8f98a8"); kutu(x - r, y - r - 2, r * 2, r * 2, b * .2, "#fff"); logoX(x, y - 2, r * 1.25); return; }
  const yol = (rr, dy) => { c.beginPath(); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * T / n + (t === 3 ? Math.PI / 6 : 0); c.lineTo(x + Math.cos(a) * rr, y + dy + (t === 2 ? rr * .18 : 0) + Math.sin(a) * rr); } c.closePath(); };
  const k = t === 2 ? 1.18 : t === 1 ? .95 : 1.06; c.lineJoin = "round";
  c.lineWidth = b * .1; c.fillStyle = c.strokeStyle = boya(f, -.35); yol(r * k, 2.5); c.fill(); c.stroke();
  c.fillStyle = c.strokeStyle = gecis(y - r, y + r, boya(f, .3), f); yol(r * k, -1); c.fill(); c.stroke();
  c.fillStyle = "#ffffff40"; yol(r * k * .6, -1); c.fill(); oval(x - r * .28, y - r * .42, r * .26, r * .14, "#ffffffb8");
}
function Uclu() {
  const SX = 7, SY = 9, B = 54, X0 = 11, Y0 = 72, e = Efekt(); let g, kalan = 75, tut = null, faz = "bos", takas = null, sure = 0, zincir = 0, t = 0, ip = 0;
  const o = { puan: 0, bitti: false, kirp: 60, ipucu: "Bir taşı yanındakiyle kaydırarak yer değiştir. Üç aynı taşı yan yana getir!" };
  const eslesen = () => { const s = new Set(); for (let r = 0; r < SY; r++) for (let k = 0; k < SX; k++) for (const [a, b] of [[0, 1], [1, 0]]) { const v = g[r][k]?.t; if (v === undefined) continue; if (g[r + a]?.[k + b]?.t === v && g[r + 2 * a]?.[k + 2 * b]?.t === v) for (let i = 0; i < 3; i++) s.add((r + a * i) * SX + k + b * i); } return [...s]; };
  const degis = ([a, b], [c, d]) => { [g[a][b], g[c][d]] = [g[c][d], g[a][b]]; };
  function hamle() { for (let r = 0; r < SY; r++) for (let k = 0; k < SX; k++) for (const [a, b] of [[0, 1], [1, 0]]) { if (r + a >= SY || k + b >= SX) continue; degis([r, k], [r + a, k + b]); const v = eslesen().length; degis([r, k], [r + a, k + b]); if (v) return [r, k]; } return null; }
  function kur() { do g = Array.from({ length: SY }, () => Array.from({ length: SX }, () => ({ t: tam(6), x: 0, y: 0, o: 1 }))); while (eslesen().length || !hamle()); }
  kur();
  function patlat(s) {
    zincir++; const kaz = s.length * 10 * zincir; o.puan += kaz; let mx = 0, my = 0;
    for (const i of s) { const r = Math.floor(i / SX), k = i % SX, x = X0 + k * B + B / 2, y = Y0 + r * B + B / 2; mx += x / s.length; my += y / s.length; g[r][k].o = .99; e.patla(x, y, [["#fff", ...RENK][g[r][k].t], "#fff"], 5); }
    e.yaz(`+${kaz}`, mx, my, 26 + Math.min(20, zincir * 5), "#ffd21f"); if (zincir > 1) e.yaz(`${zincir}x ZİNCİR!`, 200, 300, 40); ton(420 + zincir * 110, .16, "triangle", 900 + zincir * 120, .15); faz = "patla"; sure = .22; if (s.length > 4) sevinc();
  }
  function dusur() { for (let k = 0; k < SX; k++) { let y = SY - 1; for (let r = SY - 1; r >= 0; r--) if (g[r][k].o === 1) { const q = g[r][k]; q.y -= (y - r) * B; g[y--][k] = q; } for (let i = 0; y >= 0; y--, i++) g[y][k] = { t: tam(6), x: 0, y: -(y + 1) * B - i * 14 - 20, o: 1 }; } faz = "dus"; }
  o.bas = (x, y) => { const k = Math.floor((x - X0) / B), r = Math.floor((y - Y0) / B); if (faz === "bos" && g[r]?.[k]) tut = [r, k, x, y]; };
  o.oynat = (x, y) => { if (!tut || faz !== "bos") return; const dx = x - tut[2], dy = y - tut[3]; if (Math.hypot(dx, dy) < 20) return; const a = [tut[0], tut[1]], b = Math.abs(dx) > Math.abs(dy) ? [a[0], a[1] + Math.sign(dx)] : [a[0] + Math.sign(dy), a[1]]; tut = null; ip = 0; if (!g[b[0]]?.[b[1]]) return; degis(a, b); const dX = (b[1] - a[1]) * B, dY = (b[0] - a[0]) * B, p = g[a[0]][a[1]], q = g[b[0]][b[1]]; p.x = dX; p.y = dY; q.x = -dX; q.y = -dY; takas = [a, b]; faz = "takas"; sure = .16; };
  o.birak = () => { tut = null; };
  o.adim = (d) => {
    t += d; e.adim(d); ip += d; if (!o.demo) kalan = Math.max(0, kalan - d); if (sure > 0) sure -= d;
    let hareket = 0; for (const s of g) for (const q of s) { if (q.o < 1) q.o = Math.max(0, q.o - d * 5); if (faz === "takas" || faz === "geri") { q.x *= Math.max(0, 1 - d * 20); q.y *= Math.max(0, 1 - d * 20); } else if (q.y < 0) { q.v = (q.v ?? 0) + 2600 * d; q.y = Math.min(0, q.y + q.v * d); hareket = 1; if (!q.y) q.v = 0; } }
    if (faz === "takas" && sure <= 0) { const s = eslesen(); if (s.length) { zincir = 0; patlat(s); } else { degis(...takas); const [a, b] = takas, dX = (b[1] - a[1]) * B, dY = (b[0] - a[0]) * B; Object.assign(g[a[0]][a[1]], { x: dX, y: dY }); Object.assign(g[b[0]][b[1]], { x: -dX, y: -dY }); faz = "geri"; sure = .16; ton(180, .12, "square", 120); } }
    else if (faz === "geri" && sure <= 0) sifirla();
    else if (faz === "patla" && sure <= 0) dusur();
    else if (faz === "dus" && !hareket) { const s = eslesen(); if (s.length) patlat(s); else { sifirla(); if (!hamle()) { kur(); e.yaz("KARIŞTIRILDI", 200, 300, 34); } } }
    if (kalan <= 0 && faz === "bos") o.bitti = true;
  };
  function sifirla() { faz = "bos"; for (const s of g) for (const q of s) q.x = q.y = 0; }
  o.durum = () => `${Math.ceil(kalan)} sn`;
  o.ciz = () => {
    const c = K.c; zemin("#7b2d8e", "#3a1657"); for (let i = 0; i < 7; i++) daire(60 + i * 53, K.H - 40 + Math.sin(i * 2) * 60, 70, "#ffffff08");
    kutu(X0 - 6, Y0 - 6, SX * B + 12, SY * B + 12, 16, "#2a0f42"); c.save(); c.beginPath(); c.roundRect(X0 - 3, Y0 - 3, SX * B + 6, SY * B + 6, 13); c.clip();
    for (let r = 0; r < SY; r++) for (let k = 0; k < SX; k++) if ((r + k) % 2) { c.fillStyle = "#3b1959"; c.fillRect(X0 + k * B, Y0 + r * B, B, B); }
    const h = ip > 5 && faz === "bos" ? (o.ip ??= hamle()) : (o.ip = null);
    for (let r = 0; r < SY; r++) for (let k = 0; k < SX; k++) { const q = g[r][k], z = q.o * (tut && tut[0] === r && tut[1] === k ? 1.14 : 1) * (h && h[0] === r && h[1] === k ? 1 + Math.sin(t * 9) * .1 : 1); if (z > .02) mucevher(X0 + k * B + B / 2 + q.x, Y0 + r * B + B / 2 + q.y, B * z, q.t); }
    c.restore(); if (K.H - (Y0 + SY * B) > 60) okxTR(200, (K.H + Y0 + SY * B) / 2, 24); e.ciz();
  };
  return o;
}

// ================= BALON =================
function Balon() {
  const r = 20, SA = 34.6, e = Efekt(), UST = 62; let sira = [], kay = 0, el = tam(5), sonraki = tam(5), top = null, nisan = null, atis = 0, dusen = [], t = 0, kayma = 0;
  const o = { puan: 0, bitti: false, kirp: 30, ipucu: "Parmağınla nişan al, bırakınca balon gider. Üç aynı rengi birleştir!" };
  const satir = () => Array.from({ length: 10 }, () => tam(5)), tek = (y) => (y + kay) % 2, X = (y, k) => 20 + k * 40 * .975 + (tek(y) ? 19.5 : 0) + (tek(y) ? 0 : 0), Y = (y) => UST + r + y * SA - kayma, TY = () => K.H - 74, SON = () => Math.floor((K.H - 170 - UST) / SA);
  const var1 = (y, k) => k >= 0 && k < (tek(y) ? 9 : 10);
  for (let i = 0; i < 6; i++) sira.push(satir().map((v, k) => (i && Math.random() < .45 ? sira[i - 1]?.[k] ?? v : v)));
  const duzelt = () => sira.forEach((s, y) => { if (tek(y)) s[9] = null; }); duzelt();
  const komsu = (y, k) => { const d = tek(y) ? 1 : 0; return [[y, k - 1], [y, k + 1], [y - 1, k - 1 + d], [y - 1, k + d], [y + 1, k - 1 + d], [y + 1, k + d]].filter(([a, b]) => a >= 0 && var1(a, b)); };
  const deger = (y, k) => sira[y]?.[k] ?? null;
  function yay(bas, kosul) { const g = new Set(bas.map(([y, k]) => y * 10 + k)), q = [...bas]; while (q.length) for (const [a, b] of komsu(...q.pop())) if (!g.has(a * 10 + b) && deger(a, b) !== null && kosul(deger(a, b))) { g.add(a * 10 + b); q.push([a, b]); } return g; }
  function yerles() {
    let en = null, em = 1e9; for (let y = 0; y <= sira.length; y++) for (let k = 0; k < 10; k++) if (var1(y, k) && deger(y, k) === null && (y === 0 || komsu(y, k).some(([a, b]) => deger(a, b) !== null))) { const m = Math.hypot(X(y, k) - top.x, Y(y) - top.y); if (m < em) { em = m; en = [y, k]; } }
    const f = top.f; top = null; if (!en) return; const [y, k] = en; while (sira.length <= y) sira.push(Array(10).fill(null)); sira[y][k] = f; ton(300, .06, "triangle", 240, .15);
    const ay = yay([[y, k]], (v) => v === f);
    if (ay.size >= 3) {
      for (const i of ay) { const a = Math.floor(i / 10), b = i % 10; sira[a][b] = null; e.patla(X(a, b), Y(a), [RENKB[f], "#fff"], 7); }
      const bagli = yay(sira[0].flatMap((v, b) => (v !== null ? [[0, b]] : [])), () => true); let n = 0;
      sira.forEach((s, a) => s.forEach((v, b) => { if (v !== null && !bagli.has(a * 10 + b)) { s[b] = null; n++; dusen.push({ x: X(a, b), y: Y(a), f: v, vy: R(-90, 0), vx: R(-60, 60) }); } }));
      const kaz = ay.size * 10 + n * 20; o.puan += kaz; e.yaz(`+${kaz}`, X(y, k), Y(y), n ? 40 : 28, "#ffd21f"); n > 2 ? sevinc() : ton(520, .14, "triangle", 1000, .15);
    } else if (++atis % 5 === 0) yeniSatir();
    while (sira.length && sira.at(-1).every((v) => v === null)) sira.pop(); if (sira.length < 4) { yeniSatir(); yeniSatir(); }
    if (sira.length > SON()) { o.son = 1; e.yaz("ÇİZGİYİ GEÇTİ!", 200, 300, 38); }
  }
  function yeniSatir() { kay = 1 - kay; sira.unshift(satir()); if (tek(0)) sira[0][9] = null; kayma += SA; }
  const RENKB = ["#ff4d5e", "#ffc21f", "#2ecc71", "#2e9bff", "#f4f6fa"];
  function balon(x, y, f, b = r) { const c = K.c; daire(x, y, b - .5, boya(RENKB[f], -.3)); const g = c.createRadialGradient(x - b * .3, y - b * .4, 1, x, y, b); g.addColorStop(0, boya(RENKB[f], .55)); g.addColorStop(.55, RENKB[f]); g.addColorStop(1, boya(RENKB[f], -.22)); daire(x, y, b - 1.5, g); if (f === 4) logoX(x, y + 1, b * .85); oval(x - b * .33, y - b * .48, b * .24, b * .14, "#ffffffc9"); }
  const yon = () => { const a = Math.atan2(TY() - nisan[1], nisan[0] - 200); return sinir(a < -Math.PI / 2 ? Math.PI : a, .16, Math.PI - .16); };
  o.bas = o.oynat = (x, y) => { if (y || y === 0) nisan = basili || !top ? [x, y] : nisan; }; let basili = false; const eski = o.oynat; o.bas = (x, y) => { basili = true; nisan = [x, y]; }; o.oynat = (x, y) => { if (basili) eski(x, y); };
  o.birak = () => { basili = false; if (!nisan || top || o.son) { nisan = null; return; } const a = yon(); top = { x: 200, y: TY(), vx: Math.cos(a) * 780, vy: -Math.sin(a) * 780, f: el }; el = sonraki; const kalanR = [...new Set(sira.flat().filter((v) => v !== null))]; sonraki = kalanR.length ? kalanR[tam(kalanR.length)] : tam(5); nisan = null; ton(240, .1, "square", 520, .06); };
  o.adim = (d) => {
    t += d; e.adim(d); kayma = Math.max(0, kayma - d * 160); for (const b of dusen) { b.vy += 900 * d; b.y += b.vy * d; b.x += b.vx * d; } dusen = dusen.filter((b) => b.y < K.H + 30);
    for (let i = 0; i < 4 && top; i++) { top.x += top.vx * d / 4; top.y += top.vy * d / 4; if (top.x < r || top.x > W - r) { top.x = sinir(top.x, r, W - r); top.vx *= -1; } let c = top.y < UST + r; for (let y = 0; y < sira.length && !c; y++) for (let k = 0; k < 10 && !c; k++) if (deger(y, k) !== null && var1(y, k) && Math.hypot(X(y, k) - top.x, Y(y) - top.y) < r * 1.72) c = true; if (c) yerles(); }
    if (o.son && (o.son -= d) <= 0) o.bitti = true;
  };
  o.durum = () => `${5 - atis % 5} ıska hakkı`;
  o.ciz = () => {
    const c = K.c; zemin("#0d7fb8", "#0a3d73"); for (let i = 0; i < 9; i++) daire((i * 97 + 30) % 400, K.H - ((t * 14 + i * 97) % (K.H + 80)) + 40, 10 + i * 3, "#ffffff0d");
    const cy = UST + r + SON() * SA; c.setLineDash([9, 9]); cizgi("#ffffff80", 2, 0, cy, W, cy); c.setLineDash([]);
    sira.forEach((s, y) => s.forEach((v, k) => { if (v !== null && var1(y, k)) balon(X(y, k), Y(y), v); })); for (const b of dusen) balon(b.x, b.y, b.f); if (top) balon(top.x, top.y, top.f);
    if (nisan && !top) { let x = 200, y = TY(), a = yon(), vx = Math.cos(a) * 17, vy = -Math.sin(a) * 17; for (let i = 0; i < 34 && y > 90; i++) { x += vx; y += vy; if (x < r || x > W - r) { vx *= -1; x = sinir(x, r, W - r); } daire(x, y, 3.6 - i * .06, "#ffffffc0"); } }
    c.fillStyle = "#082f59"; c.beginPath(); c.ellipse(200, K.H + 26, 190, 74, 0, 0, T); c.fill(); if (nisan) { const a = yon(); cizgi("#ffd21f", 9, 200, TY(), 200 + Math.cos(a) * 42, TY() - Math.sin(a) * 42); } daire(200, TY(), 29, "#ffd21f"); daire(200, TY(), 24, "#082f59"); if (!top) balon(200, TY(), el, 21); balon(290, K.H - 34, sonraki, 14); e.ciz();
  };
  return o;
}

// ================= KESKİN =================
function Keskin() {
  const e = Efekt(), TUR = [["#1f8f45", "#ff4757", "#e8ffd9", 36], ["#ff8c1a", "#ffb347", "#fff0d0", 29], ["#7a5230", "#8fdc4b", "#f4ffe0", 27], ["#ffd21f", "#fff0a6", "#ffe063", 30], ["#d62839", "#fff5e6", "#ffd9d0", 28]];
  let ms = [], par = [], iz = [], can = 3, dal = .4, t = 0, basili = 0, seri = [], lek = [];
  const o = { puan: 0, bitti: false, kirp: 160, ipucu: "Parmağını kaydırıp meyveleri kes. Bombaya dokunma, X altınını kaçırma!" };
  const at = (x, tip, y, vy, vx) => ms.push({ x, y: y ?? K.H + 40, vx: vx ?? (200 - x) * R(.2, .7), vy: vy ?? -Math.sqrt(2 * 620 * (K.H * R(.62, .82))), tip, a: R(0, 6), va: R(-3, 3) });
  o.demoKur = () => { ms = []; at(90, 0, 300, 0, 0); at(205, 5, 250, 0, 0); at(320, 1, 310, 0, 0); at(150, 3, 395, 0, 0); at(280, 6, 410, 0, 0); };
  const cap = (m) => (m.tip === 5 ? 27 : m.tip === 6 ? 27 : TUR[m.tip][3]);
  o.adim = (d) => {
    if (o.demo) return; t += d; e.adim(d); dal -= d;
    if (dal <= 0 && !o.son) { const z = Math.min(1, t / 60), n = 1 + tam(2 + z * 3); for (let i = 0; i < n; i++) { const q = Math.random(); at(R(50, 350), q < .09 ? 5 : q < .2 + z * .1 ? 6 : tam(5)); } dal = R(1.1, 1.7) - z * .4; }
    for (const m of [...ms, ...par]) { m.vy += 620 * d; m.x += m.vx * d; m.y += m.vy * d; m.a += m.va * d; }
    for (const m of ms) if (m.y > K.H + 50 && m.vy > 0) { m.yok = 1; if (m.tip < 5 && !o.son) { can--; e.yaz("KAÇTI!", sinir(m.x, 60, 340), K.H - 60, 28, "#ff8a8a"); ton(200, .2, "sawtooth", 90); if (can <= 0) o.son = .9; } }
    ms = ms.filter((m) => !m.yok); par = par.filter((m) => m.y < K.H + 60); for (const p of iz) p[2] -= d * 5; iz = iz.filter((p) => p[2] > 0); for (const l of lek) l.o -= d * .4; lek = lek.filter((l) => l.o > 0);
    if (seri.length && t - seri.at(-1) > .3) { if (seri.length > 2) { const k = seri.length * 10; o.puan += k; e.yaz(`${seri.length}'Lİ KOMBO +${k}`, 200, K.H * .4, 34, "#ffd21f"); sevinc(); } seri = []; }
    if (o.son && (o.son -= d) <= 0) o.bitti = true;
  };
  o.bas = (x, y) => { basili = 1; iz = [[x, y, 1]]; };
  o.oynat = (x, y) => {
    if (!basili || o.son) return; const [px, py] = iz.at(-1) ?? [x, y]; iz.push([x, y, 1]); const L = Math.hypot(x - px, y - py); if (L < 3) return;
    for (const m of ms) { const u = sinir(((m.x - px) * (x - px) + (m.y - py) * (y - py)) / (L * L), 0, 1); if (m.yok || Math.hypot(px + (x - px) * u - m.x, py + (y - py) * u - m.y) > cap(m) + 4) continue; m.yok = 1;
      if (m.tip === 6) { can--; e.patla(m.x, m.y, ["#ff7a1a", "#ffd21f", "#333"], 46); e.yaz("BOOM!", 200, K.H * .4, 60, "#ff7a1a"); ton(120, .6, "sawtooth", 30, .2); if (can <= 0) o.son = .9; continue; }
      const a = Math.atan2(y - py, x - px); seri.push(t);
      if (m.tip === 5) { o.puan += 50; e.yaz("+50", m.x, m.y, 40, "#ffd21f"); e.patla(m.x, m.y, ["#ffd21f", "#fff"], 26); ton(800, .2, "triangle", 1600, .15); continue; }
      o.puan += 10; ton(700, .07, "sawtooth", 200, .06); e.patla(m.x, m.y, [TUR[m.tip][1]], 13); lek.push({ x: m.x, y: m.y, f: TUR[m.tip][1], o: .5, r: R(24, 38) }); for (const s of [0, 1]) par.push({ ...m, yari: s, a, vx: m.vx + Math.sin(a) * (s ? -90 : 90), vy: m.vy * .4 + (s ? 60 : -60) * Math.cos(a), va: s ? 3 : -3 });
    }
    ms = ms.filter((m) => !m.yok);
  };
  o.birak = () => { basili = 0; };
  o.durum = () => `${"♥".repeat(Math.max(0, can))}${"♡".repeat(3 - Math.max(0, can))}`;
  function meyve(m) {
    const c = K.c, [kab, ic, ic2, r] = TUR[m.tip] ?? [0, 0, 0, 27]; c.save(); c.translate(m.x, m.y); c.rotate(m.a);
    if (m.tip === 5) xMadalya(0, 0, 28); else if (m.tip === 6) { daire(0, 0, 25, "#1d212b"); daire(-8, -9, 6, "#5c6577"); kutu(-7, -32, 14, 10, 3, "#454b58"); cizgi("#c9a26a", 3, 0, -32, 6, -40, 13, -39); daire(14, -40, 4 + Math.sin(t * 30) * 2, "#ff7a1a"); cizgi("#ff4d5e", 5, -8, -4, 8, 11); cizgi("#ff4d5e", 5, 8, -4, -8, 11); }
    else if (m.yari !== undefined) { c.beginPath(); c.arc(0, 0, r, m.yari ? 0 : Math.PI, m.yari ? Math.PI : T); c.closePath(); c.fillStyle = kab; c.fill(); c.beginPath(); c.ellipse(0, 0, r, r * .32, 0, 0, T); c.fillStyle = ic2; c.fill(); c.beginPath(); c.ellipse(0, 0, r * .86, r * .25, 0, 0, T); c.fillStyle = ic; c.fill(); for (let i = -2; i < 3; i++) oval(i * r * .28, 0, 2, 3, "#2a1a10"); }
    else { const g = c.createRadialGradient(-r * .35, -r * .4, 2, 0, 0, r * 1.05); g.addColorStop(0, boya(kab, .5)); g.addColorStop(.6, kab); g.addColorStop(1, boya(kab, -.4)); daire(0, 0, r, g); if (m.tip === 0) { c.save(); c.beginPath(); c.arc(0, 0, r, 0, T); c.clip(); c.strokeStyle = "#0b5a28"; c.lineWidth = 6; for (const w of [-.95, -.35, .35, .95]) { c.beginPath(); c.ellipse(0, 0, Math.abs(w) * r, r * 1.1, 0, w < 0 ? Math.PI / 2 : -Math.PI / 2, w < 0 ? Math.PI * 1.5 : Math.PI / 2); c.stroke(); } c.restore(); } else { cizgi("#5b3a1c", 4, 0, -r + 2, 3, -r - 8); oval(10, -r - 5, 9, 4, "#3aa84a"); } oval(-r * .36, -r * .46, r * .22, r * .13, "#ffffffa0"); }
    c.restore();
  }
  o.ciz = () => {
    const c = K.c; zemin("#6b4226", "#3d2413"); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#5d381f" : "#66402a"; c.fillRect(i * 67, 0, 66, K.H); c.fillStyle = "#2b180b"; c.fillRect(i * 67 + 65, 0, 2.5, K.H); for (let q = 0; q < 4; q++) cizgi("#4a2c1755", 2, i * 67 + 14 + q * 13, 0, i * 67 + 10 + q * 13, K.H * .5, i * 67 + 16 + q * 12, K.H); }
    c.globalAlpha = .16; okxTR(200, K.H * .5, 62); c.globalAlpha = 1; for (const l of lek) { c.globalAlpha = l.o; daire(l.x, l.y, l.r, l.f); daire(l.x + l.r, l.y + 9, l.r * .3, l.f); daire(l.x - l.r * .8, l.y - 12, l.r * .4, l.f); c.globalAlpha = 1; }
    for (const m of par) meyve(m); for (const m of ms) meyve(m); for (let i = 1; i < iz.length; i++) { cizgi("#8fd8ff80", 15 * iz[i][2], iz[i - 1][0], iz[i - 1][1], iz[i][0], iz[i][1]); cizgi("#fff", 6 * iz[i][2], iz[i - 1][0], iz[i - 1][1], iz[i][0], iz[i][1]); } e.ciz();
  };
  return o;
}

// ================= KULE =================
function Kule() {
  const e = Efekt(), H0 = 30; let k = [{ x: 0, z: 0, w: 150, d: 150 }], h, dus = [], kam = 0, t = 0, tamlik = 0;
  const o = { puan: 0, bitti: false, kirp: 230, ipucu: "Blok tam üstteyken dokun! Taşan kısım kesilir, kuleyi en yükseğe çıkar." };
  const renk = (i) => `hsl(${(200 + i * 9) % 360} 72% 58%)`, koyu = (i, l) => `hsl(${(200 + i * 9) % 360} 66% ${l}%)`;
  const yeni = () => { const s = k.at(-1), e1 = k.length % 2 ? "x" : "z"; h = { ...s, e: e1, y: 1, f: 0 }; h[e1] = s[e1] - 190; h.hiz = Math.min(330, 165 + k.length * 5); h.yon = 1; };
  const P = (x, y, z) => [200 + (x - z) * .866 * .82, K.H * .66 + (x + z) * .5 * .82 - y + kam];
  function prizma(b, i, ek = 0, son) { const { x, z, w, d } = b, y = i * H0 + ek, a = [x - w / 2, z - d / 2, x + w / 2, z + d / 2], q = (X, Y, Z) => P(X, Y, Z); if (P(0, y, 0)[1] > K.H + 160) return; const f = son ?? i;
    cok(koyu(f, 44), ...q(a[0], y + H0, a[3]), ...q(a[2], y + H0, a[3]), ...q(a[2], y, a[3]), ...q(a[0], y, a[3])); cok(koyu(f, 33), ...q(a[2], y + H0, a[1]), ...q(a[2], y + H0, a[3]), ...q(a[2], y, a[3]), ...q(a[2], y, a[1])); cok(renk(f), ...q(a[0], y + H0, a[1]), ...q(a[2], y + H0, a[1]), ...q(a[2], y + H0, a[3]), ...q(a[0], y + H0, a[3])); const m = q(a[0], y + H0, a[3]), n = q(a[2], y + H0, a[3]), l = q(a[2], y + H0, a[1]); cizgi("#ffffff66", 1.5, ...m, ...n, ...l); }
  yeni(); o.demoKur = () => { k = [k[0]]; for (let i = 1; i < 9; i++) k.push({ x: Math.sin(i * 2) * 5, z: Math.cos(i * 3) * 5, w: 150 - i * 5, d: 150 - i * 4 }); yeni(); h.x = 40; kam = 8 * H0 - 90; };
  o.bas = () => {
    if (o.son) return; const s = k.at(-1), a = h.e, b = a === "x" ? "w" : "d", fark = h[a] - s[a], kalan = s[b] - Math.abs(fark);
    if (kalan <= 3) { dus.push({ ...h, i: k.length, vy: 0, ek: 0 }); h = null; o.son = 1.1; ton(190, .6, "sawtooth", 50, .14); return; }
    const y = { x: h.x, z: h.z, w: h.w, d: h.d };
    if (Math.abs(fark) < 5) { y[a] = s[a]; tamlik++; if (tamlik >= 4) y[b] = Math.min(150, y[b] + 10); o.puan += 3; e.yaz(tamlik > 1 ? `MÜKEMMEL x${tamlik}` : "MÜKEMMEL!", 200, K.H * .32, 32, "#ffd21f"); ton(520 * 1.06 ** Math.min(12, tamlik), .22, "triangle", 1040, .17); }
    else { tamlik = 0; y[b] = kalan; y[a] = s[a] + fark / 2; const p = { ...y, i: k.length, vy: 0, ek: 0 }; p[b] = Math.abs(fark); p[a] = y[a] + Math.sign(fark) * (kalan + Math.abs(fark)) / 2; dus.push(p); ton(300, .1, "square", 170, .08); }
    k.push(y); o.puan++; yeni();
  };
  o.oynat = o.birak = () => {};
  o.adim = (d) => { if (o.demo) return; t += d; e.adim(d); if (h) { const s = k.at(-1); h[h.e] += h.yon * h.hiz * d; if (Math.abs(h[h.e] - s[h.e]) > 190) { h[h.e] = s[h.e] + h.yon * 190; h.yon *= -1; } } for (const p of dus) { p.vy -= 900 * d; p.ek += p.vy * d; } dus = dus.filter((p) => p.ek > -900); kam += (Math.max(0, (k.length - 4) * H0) - kam) * Math.min(1, d * 5); if (o.son && (o.son -= d) <= 0) o.bitti = true; };
  o.durum = () => `${k.length - 1}. kat`;
  o.ciz = () => {
    const n = k.length, c = K.c; zemin(`hsl(${(225 + n * 5) % 360} 58% 24%)`, `hsl(${(265 + n * 5) % 360} 52% 50%)`); for (let i = 0; i < 26; i++) daire((i * 83) % 400, ((i * 131 + kam * .3) % K.H), i % 3 ? 1.4 : 2.4, "#ffffff80");
    const g = P(0, 0, 0); if (g[1] < K.H + 100) { c.fillStyle = "#0b1030"; c.beginPath(); c.moveTo(...P(-85, 0, 85)); c.lineTo(...P(85, 0, 85)); c.lineTo(...P(85, 0, -85)); c.lineTo(P(85, 0, -85)[0], K.H + 9); c.lineTo(P(-85, 0, 85)[0], K.H + 9); c.fill(); cok("#1b2454", ...P(-85, 0, -85), ...P(85, 0, -85), ...P(85, 0, 85), ...P(-85, 0, 85)); const [px, py] = P(0, 0, 85); if (py < K.H - 70) okxTR(px + 35, py + 72, 17); }
    for (const p of dus) if (p.ek < -30) prizma(p, p.i, p.ek); k.forEach((b, i) => prizma(b, i)); for (const p of dus) if (p.ek >= -30) prizma(p, p.i, p.ek); if (h) prizma(h, n);
    const s = k.at(-1); if (!h && s) return e.ciz(); c.save(); const [lx, ly] = P(h.x, (n + 1) * H0, h.z); c.translate(lx, ly); c.transform(.866, .5, -.866, .5, 0, 0); if (Math.min(h.w, h.d) > 34) logoX(0, 0, Math.min(h.w, h.d) * .38, "#ffffffd0"); c.restore(); e.ciz();
  };
  return o;
}

// ================= YILAN =================
function Yilan() {
  const B = 25, SX = 15, X0 = 12.5, Y0 = 68, e = Efekt(), SY = Math.max(12, Math.floor((K.H - Y0 - 22) / B)); let y = [[7, 8], [6, 8], [5, 8], [4, 8], [3, 8]], yon = [1, 0], kuyruk = [], onceki = y.map((p) => [...p]), sayac = 0, t = 0, tut = null, ozel = null, yem, agiz = 0;
  const o = { puan: 0, bitti: false, kirp: 70, ipucu: "Dönmek için parmağını o yöne kaydır. X'leri ye, duvara ve kendine çarpma!" };
  const bos = () => { let p; do p = [tam(SX), tam(SY)]; while (y.some((q) => q[0] === p[0] && q[1] === p[1]) || ozel && ozel[0] === p[0] && ozel[1] === p[1]); return p; }; yem = [11, 8];
  const hiz = () => Math.max(.085, .19 - y.length * .0028);
  const don = (a) => { const s = kuyruk.at(-1) ?? yon; if ((a[0] !== -s[0] || a[1] !== -s[1]) && (a[0] !== s[0] || a[1] !== s[1]) && kuyruk.length < 2) kuyruk.push(a); };
  o.bas = (x, yy) => { tut = [x, yy]; }; o.birak = () => { tut = null; };
  o.oynat = (x, yy) => { if (!tut) return; const a = x - tut[0], b = yy - tut[1]; if (Math.hypot(a, b) < 20) return; don(Math.abs(a) > Math.abs(b) ? [Math.sign(a), 0] : [0, Math.sign(b)]); tut = [x, yy]; };
  o.yon = don;
  o.adim = (d) => {
    t += d; e.adim(d); agiz = Math.max(0, agiz - d * 3); if (o.son) { if ((o.son -= d) <= 0) o.bitti = true; return; } if (ozel && (ozel[2] -= d) <= 0) ozel = null; if ((sayac += d) < hiz()) return; sayac -= hiz(); yon = kuyruk.shift() ?? yon; const b = [y[0][0] + yon[0], y[0][1] + yon[1]];
    if (b[0] < 0 || b[1] < 0 || b[0] >= SX || b[1] >= SY || y.slice(0, -1).some((p) => p[0] === b[0] && p[1] === b[1])) { o.son = 1; sayac = 0; onceki = y.map((p) => [...p]); e.yaz("ÇARPTIN!", 200, 300, 44); e.patla(X0 + y[0][0] * B + 12, Y0 + y[0][1] * B + 12, ["#2ecc71", "#fff"], 30); ton(180, .5, "sawtooth", 50, .14); return; }
    onceki = y.map((p) => [...p]); y.unshift(b); const X = X0 + b[0] * B + B / 2, Y = Y0 + b[1] * B + B / 2;
    if (b[0] === yem[0] && b[1] === yem[1]) { o.puan += 10; agiz = 1; e.yaz("+10", X, Y - 14, 24, "#ffd21f"); e.patla(X, Y, ["#ffd21f", "#fff"], 12); ton(600 + y.length * 8, .1, "triangle", 1000, .16); onceki.push([...onceki.at(-1)]); yem = bos(); if (!ozel && Math.random() < .22) ozel = [...bos(), 6]; } else { if (ozel && b[0] === ozel[0] && b[1] === ozel[1]) { o.puan += 40; ozel = null; agiz = 1; e.yaz("+40", X, Y - 14, 36, "#ff8ad0"); sevinc(); } y.pop(); }
  };
  o.durum = () => `Boy ${y.length}`;
  o.ciz = () => {
    const c = K.c; zemin("#14503f", "#0b3328"); kutu(X0 - 6, Y0 - 6, SX * B + 12, SY * B + 12, 13, "#07241c"); for (let r = 0; r < SY; r++) for (let k = 0; k < SX; k++) { c.fillStyle = (r + k) % 2 ? "#8fd14f" : "#99da5a"; c.fillRect(X0 + k * B, Y0 + r * B, B, B); }
    c.globalAlpha = .13; okxTR(200, Y0 + SY * B / 2, 58, "#0b3a10"); c.globalAlpha = 1; const m = (p) => [X0 + p[0] * B + B / 2, Y0 + p[1] * B + B / 2], [yx, yy] = m(yem); oval(yx, yy + 11, 9, 3, "#0b3a1050"); xMadalya(yx, yy - 1 + Math.sin(t * 5) * 1.5, 12.5); if (ozel) { const [a, b] = m(ozel); c.globalAlpha = ozel[2] < 2 && Math.floor(t * 8) % 2 ? .35 : 1; daire(a, b, 13, "#c92b86"); daire(a - 1, b - 2, 11, "#ff6fc1"); logoX(a, b - 1, 12, "#fff"); c.globalAlpha = 1; }
    const k = sinir(sayac / hiz(), 0, 1), p = y.map((q, i) => m([ara(onceki[i]?.[0] ?? q[0], q[0], k), ara(onceki[i]?.[1] ?? q[1], q[1], k)])), n = p.length; const g = (dx, dy, ek, f) => { for (let i = n - 1; i > 0; i--) cizgi(typeof f === "function" ? f(i) : f, (i > n - 4 ? 12 + (n - i) * 2.6 : 21) + ek, p[i][0] + dx, p[i][1] + dy, p[i - 1][0] + dx, p[i - 1][1] + dy); };
    g(3, 5, 0, "#0b3a1030"); g(0, 0, 0, "#14508f"); g(0, -1.5, -5, (i) => (i % 2 ? "#2e9bff" : "#51b0ff")); const [hx, hy] = p[0]; daire(hx, hy, 14.5 + agiz * 2.5, "#14508f"); daire(hx, hy - 1.5, 12.5 + agiz * 2.5, "#2e9bff"); const [a, b] = yon; for (const s of [-1, 1]) { const ex = hx + a * 4 - b * s * 6.5, ey = hy + b * 4 + a * s * 6.5; daire(ex, ey, 5, "#fff"); daire(ex + a * 1.8, ey + b * 1.8, 2.7, o.son ? "#d8332a" : "#111"); } if (Math.sin(t * 6) > .5) cizgi("#ff4d5e", 2.5, hx + a * 14, hy + b * 14, hx + a * 21, hy + b * 21); e.ciz();
  };
  return o;
}

// ================= ROKET =================
function Roket() {
  const e = Efekt(), YR = 15; let y = K.H * .42, v = 0, t = 0, yol = 0, m = [], dum = [], basladi = false;
  const o = { puan: 0, bitti: false, kirp: 150, ipucu: "Dokundukça roket yükselir. Mum grafiklerinin arasından geç, X'leri kap!" };
  const ekle = (x) => { const a = Math.max(138, 196 - o.gecen * 1.8), s = m.at(-1)?.y ?? K.H * .42; m.push({ x, a, y: sinir(s + R(-150, 150), 95 + a / 2, K.H - 95 - a / 2), f: Math.random() < .5, x1: Math.random() < .6 }); }; o.gecen = 0; for (let i = 0; i < 4; i++) ekle(340 + i * 215);
  o.demoKur = () => { m[0].x = 250; m[0].y = 300; m[0].x1 = true; y = 300; }; const zem = () => K.H - 34;
  const zipla = () => { if (o.son) return; basladi = true; v = -318; ton(300, .1, "triangle", 560, .12); for (let i = 0; i < 6; i++) dum.push({ x: 92, y: y + 6, vx: R(-120, -40), vy: R(20, 120), r: R(4, 9), o: 1 }); };
  o.bas = zipla; o.oynat = o.birak = () => {}; o.tus = zipla;
  const carp = () => { o.son = 1; v = -240; e.patla(110, y, ["#ff7a1a", "#ffd21f", "#fff", "#d8332a"], 46); ton(150, .5, "sawtooth", 40, .18); };
  o.adim = (d) => {
    if (o.demo) return; t += d; e.adim(d); for (const p of dum) { p.x += p.vx * d; p.y += p.vy * d; p.o -= d * 1.9; } dum = dum.filter((p) => p.o > 0); if (basladi || o.son) { v = Math.min(520, v + 980 * d); y += v * d; } if (o.son) { if (y > zem()) y = zem(); if ((o.son -= d) <= 0) o.bitti = true; return; }
    const h = 148 + Math.min(70, o.gecen * 2); yol += h * d; if (Math.random() < d * 34) dum.push({ x: 84, y: y + R(-3, 3), vx: -h, vy: R(-12, 12), r: R(3, 6), o: .8 });
    for (const q of m) { q.x -= h * d; if (!q.g && q.x + 27 < 105) { q.g = 1; o.gecen++; o.puan += 10; ton(720, .08, "square", 900, .05); e.yaz("+10", 105, y - 34, 22); } if (q.x1 && Math.hypot(q.x - 108, q.y - y) < 34) { q.x1 = false; o.puan += 15; e.yaz("+15", q.x, q.y - 26, 28, "#ffd21f"); e.patla(q.x, q.y, ["#ffd21f", "#fff"], 14); ton(900, .12, "triangle", 1500, .15); } if (Math.abs(q.x - 108) < 27 + YR && Math.abs(y - q.y) > q.a / 2 - YR + 3) return carp(); }
    if (m[0].x < -50) { m.shift(); ekle(m.at(-1).x + 215); } if (y > zem() - 12 || y < 0) carp();
  };
  o.durum = () => `${o.gecen} mum`;
  function mum(x, y0, y1, yes, uc) { const f = yes ? "#1fbf75" : "#f0475a"; kutu(x - 3.5, Math.min(y0, y1), 7, y1 - y0, 3, boya(f, -.25)); const a = uc ? y0 : y0 + 24, b = uc ? y1 - 24 : y1; const g = K.c.createLinearGradient(x - 27, 0, x + 27, 0); g.addColorStop(0, boya(f, .3)); g.addColorStop(.35, f); g.addColorStop(1, boya(f, -.42)); K.c.fillStyle = g; K.c.beginPath(); K.c.roundRect(x - 27, a, 54, b - a, 7); K.c.fill(); kutu(x - 20, a + 5, 6, Math.max(0, b - a - 10), 3, "#ffffff55"); }
  o.ciz = () => {
    const c = K.c; zemin("#0b1238", "#5b2f7f"); for (let i = 0; i < 44; i++) daire((((i * 79 - yol * (.05 + i % 3 * .05)) % 410) + 410) % 410, (i * 137) % (K.H * .85), i % 4 ? 1.2 : 2.2, "#ffffffa0"); const g = c.createRadialGradient(300, 150, 10, 300, 150, 62); g.addColorStop(0, "#fff6d8"); g.addColorStop(1, "#e2b86a"); daire(300, 150, 72, "#ffe9b01c"); daire(300, 150, 54, g); daire(284, 138, 9, "#c99a5060"); daire(318, 164, 13, "#c99a5060"); daire(312, 126, 6, "#c99a5060");
    for (const [hz, a, f] of [[.18, 95, "#3a2468"], [.4, 58, "#281a50"]]) { c.fillStyle = f; c.beginPath(); c.moveTo(0, K.H); for (let x = 0; x <= 404; x += 8) { const u = x + yol * hz; c.lineTo(x, K.H - a - Math.abs(Math.sin(u / 63)) * a * .8 - Math.sin(u / 23) * 9); } c.lineTo(404, K.H); c.fill(); }
    for (const q of m) { mum(q.x, -20, q.y - q.a / 2, q.f, true); mum(q.x, q.y + q.a / 2, zem() + 5, !q.f); if (q.x1) xMadalya(q.x, q.y + Math.sin(t * 4) * 4, 17, .55 + Math.abs(Math.cos(t * 3)) * .45); } c.fillStyle = "#170f33"; c.fillRect(0, zem(), W, 40); for (let i = -1; i < 4; i++) okxTR(i * 150 + 75 - yol % 150, zem() + 18, 12, "#ffffffb0"); for (const p of dum) { c.globalAlpha = p.o * .8; daire(p.x, p.y, p.r * (2 - p.o), p.o > .6 ? "#ffb347" : "#cfc6e6"); c.globalAlpha = 1; }
    c.save(); c.translate(108, y); c.rotate(sinir(v / 620, -.45, .9)); cok("#ffd21f", -26, -6, -42 - Math.random() * 12, 0, -26, 6); cok("#c71f2d", -12, -11, -28, -23, -23, -4); cok("#a51522", -12, 11, -28, 23, -23, 4); c.fillStyle = gecis(-15, 15, "#fff", "#aab4c8"); c.beginPath(); c.moveTo(34, 0); c.quadraticCurveTo(16, -18, -22, -13); c.lineTo(-26, 0); c.lineTo(-22, 13); c.quadraticCurveTo(16, 18, 34, 0); c.fill(); c.fillStyle = "#e8352b"; c.beginPath(); c.moveTo(34, 0); c.quadraticCurveTo(27, -8, 17, -11.5); c.quadraticCurveTo(21, 0, 17, 11.5); c.quadraticCurveTo(27, 8, 34, 0); c.fill(); daire(7, -1, 7.5, "#3b4760"); daire(7, -1, 5.4, "#6fc8ff"); logoX(-11, 0, 12, "#111"); c.restore(); e.ciz();
  };
  return o;
}

return {
  blok: ["Blok Yerleştir", Blok, "Satırları doldur"], uclu: ["Üçlü Taş", Uclu, "75 saniye eşleştir"], balon: ["Balon Patlat", Balon, "Aynı renkleri vur"], keskin: ["Meyve Kes", Keskin, "Bombadan kaçın"],
  kule: ["Kule Dik", Kule, "Tam zamanında dokun"], yilan: ["Yılan", Yilan, "X'leri ye, uza"], roket: ["Roket", Roket, "Mumların arasından geç"],
};
};
