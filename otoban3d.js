// 3 boyutlu gece yarışı. Oyuncu sabit durur, dünya +z yönünde (kameraya doğru) akar.
import * as THREE from "./lib/three.module.min.js";
import { mergeGeometries } from "./lib/BufferGeometryUtils.js";

const SERIT = [-3.3, 0, 3.3], UZAK = 230;
const R = (a, b) => a + Math.random() * (b - a), sec = (d) => d[Math.floor(Math.random() * d.length)];
const sinir = (x, a, b) => Math.max(a, Math.min(b, x));
const HARF = ["111101111", "101110101", "101010101"];

// ---- Dünya bükülmesi: yol virajları tüm malzemelerin köşe gölgelendiricisinde yapılır ----
const bukum = { value: new THREE.Vector2(0, 0) };
function bukul(m) {
  m.onBeforeCompile = (s) => {
    s.uniforms.bukum = bukum;
    s.vertexShader = "uniform vec2 bukum;\n" + s.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\n{ float uz = max(0.0, -mvPosition.z - 9.0); mvPosition.xy += bukum * uz * uz; gl_Position = projectionMatrix * mvPosition; }");
  };
  return m;
}
const std = (o) => bukul(new THREE.MeshStandardMaterial(o));
const isik = (renk, k = 1, o = {}) => bukul(new THREE.MeshBasicMaterial({ color: new THREE.Color(renk).multiplyScalar(k), ...o }));
const isil = (map, renk, o = {}) => bukul(new THREE.MeshBasicMaterial({ map, color: renk, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, ...o }));

// ---- Dokular (hepsi kodla çizilir) ----
function doku(w, h, ciz, tekrar) {
  const t = document.createElement("canvas"); t.width = w; t.height = h; ciz(t.getContext("2d"), w, h);
  const d = new THREE.CanvasTexture(t); d.colorSpace = THREE.SRGBColorSpace; d.anisotropy = 8;
  if (tekrar) d.wrapS = d.wrapT = THREE.RepeatWrapping;
  return d;
}
function okx(c, x, y, h, f) { // x, y: orta nokta
  const u = h / 3; c.fillStyle = f; c.font = `800 ${h * 1.42}px "Baloo 2",system-ui,sans-serif`; c.textAlign = "left";
  const sol = x - (u * 12 + c.measureText("TR").width) / 2;
  HARF.forEach((d, i) => [...d].forEach((v, k) => { if (+v) c.fillRect(sol + (i * 3.7 + k % 3) * u, y - h / 2 + Math.floor(k / 3) * u, u + .3, u + .3); }));
  c.fillText("TR", sol + u * 12, y + h * .5);
}
const parlak = () => doku(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "#fff"); g.addColorStop(.12, "#ffffffb0"); g.addColorStop(.4, "#ffffff2e"); g.addColorStop(1, "#fff0"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const serpinti = () => doku(64, 256, (c) => { // Islak yoldaki uzun ışık yansıması
  for (let y = 0; y < 256; y++) { const b = Math.sin(y / 256 * Math.PI) ** 1.6, w = 32 * (.35 + .65 * Math.random() * b); const g = c.createLinearGradient(32 - w, 0, 32 + w, 0); g.addColorStop(0, "#fff0"); g.addColorStop(.5, `rgba(255,255,255,${b * .75})`); g.addColorStop(1, "#fff0"); c.fillStyle = g; c.fillRect(0, y, 64, 1); }
});
const golge = () => doku(64, 128, (c) => { c.filter = "blur(9px)"; c.fillStyle = "#000"; c.fillRect(14, 16, 36, 96); c.fillRect(14, 16, 36, 96); });
function asfalt() {
  return doku(512, 1024, (c, w, h) => {
    c.fillStyle = "#24262b"; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26000; i++) { const g = R(20, 74); c.fillStyle = `rgba(${g},${g},${g + 4},.5)`; c.fillRect(R(0, w), R(0, h), R(1, 2.4), R(1, 2.4)); }
    for (const x of SERIT) for (const s of [-.85, .85]) { const px = (x + s + 6) / 12 * w, g = c.createLinearGradient(px - 24, 0, px + 24, 0); g.addColorStop(0, "#0000"); g.addColorStop(.5, "#07080a80"); g.addColorStop(1, "#0000"); c.fillStyle = g; c.fillRect(px - 24, 0, 48, h); }
    c.strokeStyle = "#0c0d0f"; c.lineWidth = 2; for (let i = 0; i < 6; i++) { let x = R(0, w), y = R(0, h); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 9; k++) c.lineTo(x += R(-16, 16), y += R(4, 24)); c.stroke(); }
    c.fillStyle = "#d9dbd6"; const cz = (m, y, b) => c.fillRect((m + 6) / 12 * w - 3.2, y, 6.4, b);
    cz(-5.25, 0, h); cz(5.25, 0, h); for (const y of [0, 512]) { cz(-1.65, y + 40, 210); cz(1.65, y + 40, 210); }
    c.globalAlpha = .4; c.fillStyle = "#24262b"; for (let i = 0; i < 2600; i++) c.fillRect(R(0, w), R(0, h), R(1, 5), R(1, 3)); c.globalAlpha = 1;
  }, true);
}
const islaklik = () => doku(256, 512, (c, w, h) => { // koyu: ıslak ve parlak, açık: kuru
  c.fillStyle = "#8a8a8a"; c.fillRect(0, 0, w, h); c.filter = "blur(12px)";
  for (let i = 0; i < 46; i++) { const g = R(30, 170); c.fillStyle = `rgb(${g},${g},${g})`; c.beginPath(); c.ellipse(R(0, w), R(0, h), R(12, 46), R(18, 80), 0, 0, 7); c.fill(); }
}, true);
function cephe(tip) {
  return doku(256, 512, (c, w, h) => {
    c.fillStyle = ["#0b0f18", "#100e16", "#0a1216", "#0e0f13"][tip]; c.fillRect(0, 0, w, h);
    const nx = [8, 6, 10, 5][tip], ny = [26, 20, 32, 24][tip], a = w / nx, b = h / ny;
    for (let y = 0; y < ny; y++) {
      const kat = Math.random();
      for (let x = 0; x < nx; x++) {
        const yan = Math.random() < (kat < .15 ? .85 : .33), f = yan ? sec(["#ffd9a0", "#ffc67a", "#fff0d2", "#bfe0ff", "#ffb35c"]) : sec(["#141b29", "#182233", "#101622"]);
        c.globalAlpha = yan ? R(.45, 1) : 1; c.fillStyle = f; c.fillRect(x * a + a * .14, y * b + b * .2, a * .72, b * (tip === 2 ? .7 : .56));
        if (yan) { c.globalAlpha = .45; c.fillStyle = "#1a1208"; c.fillRect(x * a + a * R(.14, .6), y * b + b * .2, a * R(.08, .3), b * .56); }
      }
    }
    c.globalAlpha = 1;
  }, true);
}
const tabela = (ters) => doku(512, 256, (c, w, h) => {
  c.fillStyle = ters ? "#f4f6f8" : "#050506"; c.fillRect(0, 0, w, h); okx(c, w / 2, h / 2, 80, ters ? "#050506" : "#fff");
  c.globalAlpha = .1; c.fillStyle = "#000"; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.5);
});

// ---- Araba gövdesi: uzunluk boyunca kesitlerden örülür ----
function govde(kesit, halka = 44, nokta = 36, us = 3) {
  const egri = (k) => new THREE.CatmullRomCurve3(kesit.map((s) => new THREE.Vector3(s[k], s[k + 1] ?? 0, 0)), false, "catmullrom", .35);
  const e1 = egri(0), e2 = egri(2), v = [], ix = [];
  for (let i = 0; i <= halka; i++) {
    const p = e1.getPoint(i / halka), q = e2.getPoint(i / halka), z = p.x, w = p.y, ort = (q.x + q.y) / 2, yy = (q.y - q.x) / 2;
    for (let j = 0; j < nokta; j++) { const a = j / nokta * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a); v.push(w * Math.sign(cs) * Math.abs(cs) ** (2 / us) * (1 - .1 * Math.max(0, sn)), ort + yy * Math.sign(sn) * Math.abs(sn) ** (2 / us), z); }
  }
  for (let i = 0; i < halka; i++) for (let j = 0; j < nokta; j++) { const a = i * nokta + j, b = i * nokta + (j + 1) % nokta, d = a + nokta, e = b + nokta; ix.push(a, b, d, b, e, d); }
  for (const [i, t] of [[0, 1], [halka, 0]]) { // uçları kapat
    const o = v.length / 3; let y = 0; for (let j = 0; j < nokta; j++) y += v[(i * nokta + j) * 3 + 1] / nokta;
    v.push(0, y, v[i * nokta * 3 + 2]);
    for (let j = 0; j < nokta; j++) { const a = i * nokta + j, b = i * nokta + (j + 1) % nokta; t ? ix.push(o, b, a) : ix.push(o, a, b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3)); g.setIndex(ix); g.computeVertexNormals();
  g.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(v.length / 3 * 2), 2));
  return g;
}
const tasi = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
const kutu = (w, h, d, x, y, z, rx, ry, rz) => tasi(new THREE.BoxGeometry(w, h, d), x, y, z, rx, ry, rz);
const boru = (r, u, x, y, z, eks = "x", r2 = r) => tasi(new THREE.CylinderGeometry(r, r2, u, 28), x, y, z, eks === "z" ? Math.PI / 2 : 0, 0, eks === "x" ? Math.PI / 2 : 0);

export function otoban3d(tuval, { ton, sevinc, efekt }) {
  const cizer = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: "high-performance" });
  cizer.toneMapping = THREE.ACESFilmicToneMapping; cizer.toneMappingExposure = 1.15;
  let oran = Math.min(1.75, devicePixelRatio || 1);
  const sahne = new THREE.Scene(); sahne.fog = new THREE.Fog("#2a2340", 45, 215);
  const kamera = new THREE.PerspectiveCamera(70, .5, .1, 600);

  // Gökyüzü ve yansıma ortamı: alacakaranlık + arabanın üzerinde kayan ışık şeritleri
  const gok = doku(16, 512, (c) => { const g = c.createLinearGradient(0, 0, 0, 512); [[0, "#060a1c"], [.26, "#111a3d"], [.39, "#3c2f5e"], [.455, "#a34d58"], [.49, "#f0905a"], [.5, "#ffc27c"], [.51, "#2a2340"], [1, "#0a0b10"]].forEach(([k, f]) => g.addColorStop(k, f)); c.fillStyle = g; c.fillRect(0, 0, 16, 512); });
  const kubbe = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 48), new THREE.MeshBasicMaterial({ map: gok, side: THREE.BackSide, fog: false, depthWrite: false }));
  sahne.add(kubbe);
  {
    const o = new THREE.Scene(); o.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 32), new THREE.MeshBasicMaterial({ map: gok, side: THREE.BackSide })));
    const s = (x, y, z, w, h, d, f, k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(f).multiplyScalar(k) })); m.position.set(x, y, z); o.add(m); };
    s(0, 16, 4, 3, .3, 34, "#fff1dc", 13); s(-15, 8, 2, .4, 1.6, 30, "#ffb06a", 8); s(15, 8, 2, .4, 1.6, 30, "#7fb4ff", 7); s(0, 7, 26, 22, 3, .4, "#cfdcff", 2.6);
    for (let i = 0; i < 26; i++) s(sec([-1, 1]) * R(18, 30), R(1, 9), R(-34, 34), 1, R(.4, 1.4), 1, sec(["#ffc67a", "#fff0d2", "#7fb4ff"]), 5);
    const p = new THREE.PMREMGenerator(cizer); sahne.environment = p.fromScene(o, .012).texture; p.dispose();
  }
  const ay = new THREE.DirectionalLight("#a9bdff", .8); ay.position.set(-4, 10, 6); sahne.add(ay);

  const D = { parlak: parlak(), serpinti: serpinti(), golge: golge(), asfalt: asfalt(), islak: islaklik(), tabela: tabela(false), tabela2: tabela(true) };
  const duz = (w, u) => new THREE.PlaneGeometry(w, u, 1, 40).rotateX(-Math.PI / 2);
  const ekle = (g, m, x = 0, y = 0, z = 0, ust = sahne) => { const n = new THREE.Mesh(g, m); n.position.set(x, y, z); n.frustumCulled = false; ust.add(n); return n; };

  // ---- Yol ----
  D.asfalt.repeat.set(1, 12); D.islak.repeat.set(2, 7);
  ekle(duz(12, 264), std({ map: D.asfalt, roughnessMap: D.islak, roughness: .82, metalness: .12, envMapIntensity: .9 }), 0, 0, -112);
  ekle(duz(190, 264), std({ color: "#14151a", roughness: .75 }), 0, -.06, -112);
  const celik = std({ color: "#9aa3ad", metalness: .85, roughness: .34 }), beton = std({ color: "#4b4e55", roughness: .85 });
  for (const s of [-1, 1]) {
    ekle(new THREE.BoxGeometry(.32, .62, 264, 1, 1, 60), beton, s * 6.1, .31, -112);
    ekle(new THREE.BoxGeometry(.09, .2, 264, 1, 1, 60), celik, s * 5.93, .82, -112);
    ekle(new THREE.BoxGeometry(.05, .05, 264, 1, 1, 60), isik(s < 0 ? "#5aa2ff" : "#ff7a45", 2.2), s * 5.92, .58, -112); // barikat şerit ışığı
  }
  const akan = []; // z'si akan ve başa saran nesneler
  const akit = (n, tur) => { akan.push({ n, tur }); return n; };

  // ---- Binalar ----
  const cepheler = [0, 1, 2, 3].map((i) => { const d = cephe(i); return std({ map: d, emissive: "#ffffff", emissiveMap: d, emissiveIntensity: 1.25, roughness: .35, metalness: .3 }); });
  const bina = (s, z, uzakta) => {
    const w = R(10, 17), h = uzakta ? R(45, 105) : R(14, 48), d = R(13, 18), g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * Math.ceil(w / 14), uv.getY(i) * h / 34);
    const grup = new THREE.Group(); grup.position.set(s * ((uzakta ? 38 : 15) + w / 2), 0, z); sahne.add(grup);
    ekle(g, sec(cepheler), 0, h / 2, 0, grup);
    if (!uzakta && Math.random() < .55) { // neon şerit
      const f = sec(["#35d0ff", "#ff4d8d", "#ffb347", "#7dff9a"]); ekle(new THREE.BoxGeometry(.25, h * .8, .25), isik(f, 2.4), -s * w / 2, h * .45, d / 2, grup);
      ekle(new THREE.PlaneGeometry(7, h), isil(D.parlak, f, { opacity: .3 }), -s * w / 2, h * .45, d / 2 + .2, grup);
    }
    return akit(grup, UZAK + 14);
  };
  for (let i = 0; i < 14; i++) for (const s of [-1, 1]) { bina(s, 14 - i * 17.4 + R(-2, 2)); if (i % 2) bina(s, 14 - i * 17.4, true); }

  // ---- Sokak lambaları ve yoldaki yansımaları ----
  const direk = std({ color: "#30343b", metalness: .7, roughness: .4 }), lamba = isik("#ffd9a3", 5), hale = isil(D.parlak, "#ffb765", { opacity: .85 }), yansi = isil(D.serpinti, "#ffa95a", { opacity: .34 }), huzme = isil(D.parlak, "#ffb765", { opacity: .17 });
  for (let i = 0; i < 10; i++) for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(0, 0, 10 - i * 24.4 - (s > 0 ? 12.2 : 0)); sahne.add(g);
    ekle(mergeGeometries([boru(.09, 7.4, s * 6.9, 3.7, 0, "y", .06), boru(.05, 2.6, s * 5.7, 7.35, 0, "x")]), direk, 0, 0, 0, g);
    ekle(new THREE.BoxGeometry(.95, .08, .3), lamba, s * 4.6, 7.28, 0, g); ekle(new THREE.PlaneGeometry(4.6, 4.6), hale, s * 4.6, 7.2, .1, g);
    ekle(duz(2.2, 13), yansi, s * 3.6, .035, 3, g); ekle(duz(13, 15), huzme, s * 3.4, .03, 0, g); akit(g, UZAK + 14);
  }
  // ---- OKX TR takları ve yan tabelalar ----
  for (let i = 0; i < 2; i++) {
    const g = new THREE.Group(); g.position.z = -70 - i * 122; sahne.add(g);
    ekle(mergeGeometries([boru(.2, 9, -7.2, 4.5, 0, "y"), boru(.2, 9, 7.2, 4.5, 0, "y"), kutu(14.6, .25, .25, 0, 8.9, 0), kutu(14.6, .25, .25, 0, 6, 0)]), direk, 0, 0, 0, g);
    ekle(new THREE.BoxGeometry(6.6, 3.1, .3), direk, 0, 7.5, 0, g); ekle(new THREE.PlaneGeometry(6.2, 2.8), isik("#fff", 1.7, { map: D.tabela }), 0, 7.5, .17, g);
    ekle(new THREE.PlaneGeometry(13, 7), isil(D.parlak, "#9fc4ff", { opacity: .2 }), 0, 7.5, .3, g); ekle(duz(6, 20), isil(D.serpinti, "#cfe0ff", { opacity: .28 }), 0, .04, 5, g);
    akit(g, UZAK + 14);
    const y = new THREE.Group(); y.position.set(i ? 9.4 : -9.4, 0, -28 - i * 122); y.rotation.y = i ? -.35 : .35; sahne.add(y);
    ekle(boru(.16, 5, 0, 2.5, 0, "y"), direk, 0, 0, 0, y); ekle(new THREE.BoxGeometry(5.4, 2.8, .25), direk, 0, 5.4, 0, y); ekle(new THREE.PlaneGeometry(5.1, 2.5), isik("#fff", 1.15, { map: D.tabela2 }), 0, 5.4, .14, y); akit(y, UZAK + 14);
  }

  // ---- Arabalar ----
  const cam = std({ color: "#05070a", metalness: .9, roughness: .05, envMapIntensity: 1.5 }), siyah = std({ color: "#0b0c0e", roughness: .55, metalness: .3 }), lastik = std({ color: "#0c0c0d", roughness: .9 }), jant = std({ color: "#c9ced6", metalness: 1, roughness: .2 });
  const stop = isik("#ff1d12", 1, { toneMapped: false }), krom = std({ color: "#dfe5ec", metalness: 1, roughness: .12 }), kirmiziHale = isil(D.parlak, "#ff2a1a", { opacity: .6 }), kirmiziYansi = isil(D.serpinti, "#ff2a1a", { opacity: .4 });
  const golgeM = bukul(new THREE.MeshBasicMaterial({ map: D.golge, transparent: true, depthWrite: false, fog: false }));
  const plakaM = isik("#fff", .75, { map: doku(256, 80, (c, w, h) => { c.fillStyle = "#f2f2ee"; c.fillRect(0, 0, w, h); okx(c, w / 2, h / 2, 37, "#0a0a0a"); }) });
  const logoG = (b, d) => mergeGeometries([...HARF[2]].flatMap((v, i) => (+v ? [kutu(b / 3 * .99, b / 3 * .99, d, (i % 3 - 1) * b / 3, (1 - Math.floor(i / 3)) * b / 3, 0)] : [])));
  const boya = (renk) => bukul(new THREE.MeshPhysicalMaterial({ color: renk, metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .04, envMapIntensity: 1.35 }));
  const SPOR = govde([[2.24, .84, .40, .80], [2.14, .95, .30, .95], [1.55, 1.0, .25, 1.0], [.7, .955, .22, .93], [-.4, .94, .20, .86], [-1.4, .985, .20, .80], [-2.0, .92, .22, .64], [-2.32, .72, .28, .47]]);
  const SPORCAM = govde([[1.85, .56, .7, .95], [1.15, .67, .7, 1.12], [.35, .70, .7, 1.24], [-.25, .69, .7, 1.22], [-.95, .66, .6, 1.0], [-1.4, .6, .55, .82]], 30, 30, 2.7);
  const SEDAN = govde([[2.2, .82, .36, .92], [2.12, .90, .28, 1.02], [1.4, .93, .24, 1.04], [.4, .93, .22, 1.0], [-.8, .93, .22, .96], [-1.7, .91, .24, .86], [-2.2, .78, .3, .66]]);
  const SEDANCAM = govde([[1.75, .58, .8, 1.02], [1.05, .70, .8, 1.40], [.3, .72, .8, 1.48], [-.4, .71, .8, 1.42], [-1.2, .64, .7, .98]], 30, 30, 3);
  const teker = (z1, z2, x, r) => [z1, z2].flatMap((z) => [-1, 1].map((s) => [boru(r, .27, s * x, r, z), boru(r * .66, .29, s * x, r, z), boru(r * 1.17, .06, s * (x + .06), r * 1.04, z)]));
  function arabaYap(renk, tip) {
    const g = new THREE.Group(), spor = tip === "spor", suv = tip === "suv", p = [], kat = (geo, m) => p.push([geo, m]);
    if (tip === "kamyon") {
      const beyaz = std({ color: renk, roughness: .5, metalness: .1 });
      kat(kutu(2.3, 2.5, 5.6, 0, 1.95, .2), beyaz); kat(kutu(2.2, 1.9, 1.5, 0, 1.45, -3.4), beyaz); kat(kutu(2.36, .1, .1, 0, 3.2, 3.02), krom); kat(kutu(.05, 2.4, .06, 0, 1.95, 3.02), siyah); kat(kutu(2.36, .16, .16, 0, .66, 3.02), siyah); kat(kutu(2.1, .4, 6, 0, .55, 0), siyah);
      for (const s of [-1, 1]) { kat(kutu(.34, .17, .06, s * .92, .84, 3.05), stop); kat(kutu(.2, .07, .05, s * .95, 3.1, 3.05), stop); kat(boru(.02, 2.2, s * .55, 1.95, 3.05, "y"), krom); }
      teker(2.1, -2.6, 1.0, .46).forEach(([a, b]) => { kat(a, lastik); kat(b, jant); });
      ekle(new THREE.PlaneGeometry(1.6, .8), isik("#fff", .5, { map: D.tabela }), 0, 2.3, 3.07, g); g.uz = 3.05;
    } else {
      kat((spor ? SPOR : SEDAN).clone(), boya(renk)); kat((spor ? SPORCAM : SEDANCAM).clone(), cam);
      teker(1.38, -1.42, spor ? .87 : .81, .36).forEach(([a, b, d]) => { kat(a, lastik); kat(b, jant); kat(d, siyah); });
      kat(kutu(1.62, .2, .12, 0, spor ? .7 : .8, 2.18), siyah);
      if (spor) {
        kat(kutu(1.6, .045, .05, 0, .755, 2.25), stop); for (const s of [-1, 1]) { kat(kutu(.36, .035, .05, s * .62, .665, 2.25), stop); kat(boru(.085, .16, s * .36, .4, 2.24, "z"), krom); kat(boru(.065, .17, s * .36, .4, 2.245, "z"), siyah); kat(kutu(.05, .3, .22, s * .62, 1.08, 1.98, .15), siyah); kat(kutu(.03, .2, .36, s * .95, 1.25, 2.05), siyah); }
        kat(kutu(1.92, .035, .36, 0, 1.23, 2.05, .1), siyah); kat(kutu(1.55, .16, .3, 0, .32, 2.12, -.3), siyah); for (let i = -3; i < 4; i++) kat(kutu(.025, .15, .34, i * .2, .3, 2.16, -.3), siyah);
      } else { for (const s of [-1, 1]) kat(kutu(.42, .15, .08, s * .62, .82, 2.22), stop); kat(kutu(1.5, .18, .12, 0, .36, 2.16), siyah); }
      ekle(new THREE.PlaneGeometry(.52, .16), plakaM, 0, spor ? .56 : .62, 2.265, g); g.uz = 2.3;
      if (suv) g.scale.set(1.04, 1.28, 1.02);
    }
    const m = new Map(); for (const [a, b] of p) m.set(b, [...(m.get(b) ?? []), a.index ? a.toNonIndexed() : a]);
    for (const [b, a] of m) ekle(a.length > 1 ? mergeGeometries(a) : a[0], b, 0, 0, 0, g);
    ekle(duz(3.6, 6.6), golgeM, 0, .022, 0, g); g.children.at(-1).renderOrder = 1;
    for (const s of [-.62, .62]) { const h = ekle(new THREE.PlaneGeometry(1.3, .95), kirmiziHale, s, .76, g.uz + .02, g); h.renderOrder = 3; }
    const y = ekle(duz(1.9, 5), kirmiziYansi, 0, .03, g.uz + 2.3, g); y.renderOrder = 2;
    return g;
  }
  const ben = arabaYap("#d3120f", "spor"); sahne.add(ben);
  ekle(logoG(.26, .02), isik("#fff", 1.2), 0, 1.115, 1.42, ben).rotation.x = -1.32;
  const far = ekle(duz(6.4, 30), isil(D.parlak, "#dbe8ff", { opacity: .34 }), 0, .045, -15, ben); far.renderOrder = 2;
  const alev = [-.36, .36].map((s) => ekle(new THREE.ConeGeometry(.12, 1.5, 14).rotateX(Math.PI / 2), isil(null, "#4db4ff", { opacity: .9 }), s, .4, 3, ben));
  const alevHale = ekle(new THREE.PlaneGeometry(3.2, 2), isil(D.parlak, "#4d9cff"), 0, .5, 2.7, ben);
  const havuz = [["#e8eaee", "sedan"], ["#1550b8", "spor"], ["#f2f2ef", "kamyon"], ["#101215", "suv"], ["#e0a106", "sedan"], ["#7c8590", "suv"], ["#0e7a5c", "sedan"], ["#d9dde2", "kamyon"], ["#b8bcc4", "spor"]].map(([f, t]) => { const g = arabaYap(f, t); g.visible = false; g.tip = t; sahne.add(g); return g; });
  // ---- X logoları ----
  const xG = logoG(1.05, .26), xM = std({ color: "#fff", emissive: "#dfe9ff", emissiveIntensity: .75, metalness: .2, roughness: .2 }), xH = isil(D.parlak, "#a9c8ff", { opacity: .5 });
  const xler = Array.from({ length: 24 }, () => { const g = new THREE.Group(); g.x = ekle(xG, xM, 0, 1.05, 0, g); ekle(new THREE.PlaneGeometry(2.7, 2.7), xH, 0, 1.05, -.1, g); ekle(duz(1.3, 3.4), isil(D.serpinti, "#cfe0ff", { opacity: .35 }), 0, .04, 1.2, g); g.visible = false; sahne.add(g); return g; });
  // ---- Kıvılcım ve hız çizgileri ----
  const KN = 90, kp = new Float32Array(KN * 3).fill(-99), kv = Array.from({ length: KN }, () => [0, 0, 0, 0]), kG = new THREE.BufferGeometry(); kG.setAttribute("position", new THREE.BufferAttribute(kp, 3));
  const kivil = new THREE.Points(kG, new THREE.PointsMaterial({ map: D.parlak, color: "#ffb45c", size: .42, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); kivil.frustumCulled = false; sahne.add(kivil); let ki = 0;
  const cizgiler = Array.from({ length: 26 }, () => { const m = ekle(new THREE.BoxGeometry(.02, .02, 5), isil(null, "#bcd4ff", { opacity: .0 }), sec([-1, 1]) * R(3, 7), R(.8, 5), R(-60, 6)); return m; });
  const patla = (x, y, z, n) => { for (let i = 0; i < n; i++) { const k = ki++ % KN; kp.set([x, y, z], k * 3); kv[k] = [R(-6, 6), R(2, 9), R(-4, 9), 1]; } };

  // ---- Oyun ----
  let g;
  const o = { puan: 0, bitti: false, ipucu: "Parmağını sağa sola kaydır. X logolarını topla, 10 tanede NİTRO açılır!" };
  o.sifirla = () => {
    g = { hiz: 27, yol: 0, x: 0, hx: 0, can: 3, koru: 0, sars: 0, nitro: 0, dolu: 0, seri: 0, dogum: 40, t: 0, tut: null, v: 27, son: 0 };
    Object.assign(o, { puan: 0, bitti: false }); efekt.temizle?.();
    for (const a of [...havuz, ...xler]) a.visible = false;
    koy(havuz[0], -3.3, -36); koy(havuz[1], 3.3, -62); for (let i = 0; i < 5; i++) koy(xler[i], 0, -26 - i * 6);
    kamera.position.set(0, 3.1, 8.6); o.ciz();
  };
  function koy(n, x, z) { n.visible = true; n.vurdu = false; n.position.set(x, 0, z); n.rotation.set(0, 0, 0); }
  const bosta = (d) => { const b = d.filter((n) => !n.visible); return b.length ? sec(b) : null; };
  o.boyut = (w, h) => { o.w = w; o.h = h; cizer.setPixelRatio(oran); cizer.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix(); };
  o.adim = (d) => {
    g.t += d; efekt.adim(d);
    if (g.son) { g.son -= d; if (g.son <= 0) { o.bitti = true; return; } }
    g.hiz = Math.min(62, g.hiz + d * .55); g.nitro = Math.max(0, g.nitro - d); g.koru = Math.max(0, g.koru - d); g.sars = Math.max(0, g.sars - d * 2.2);
    const v = g.son ? g.v * (1 - d * 2.5) : g.nitro ? g.hiz * 1.65 : g.koru > 1.3 ? g.hiz * .45 : g.hiz; g.v += (v - g.v) * Math.min(1, d * 4);
    const yol = g.v * d; g.yol += yol; o.puan += yol * .2 * (g.nitro ? 2 : 1);
    const eskiX = g.x; g.x += (g.hx - g.x) * Math.min(1, d * 11); g.vx = (g.x - eskiX) / Math.max(d, .001);
    bukum.value.set(Math.sin(g.yol / 260) * .0021, Math.sin(g.yol / 410) * .0005 - .00025);
    D.asfalt.offset.y = (g.yol / 22) % 1; D.islak.offset.y = (g.yol / 264 * 7) % 1;
    for (const { n, tur } of akan) { n.position.z += yol; if (n.position.z > 14) n.position.z -= tur; }
    for (const n of havuz) {
      if (!n.visible) continue;
      if (n.vurdu) { n.position.x += n.vurdu * 9 * d; n.rotation.y += n.vurdu * 2.4 * d; n.position.z += yol * .5; } else n.position.z += yol - (n.tip === "kamyon" ? 13 : 17) * d;
      if (n.position.z > 14) { n.visible = false; continue; }
      const boy = n.uz + 2.1, uz = Math.abs(n.position.x - g.x);
      if (n.vurdu || g.son || n.position.z < -boy || n.position.z > boy) continue;
      if (uz < 1.75) carp(n);
      else if (uz < 2.5 && !n.siyrik && n.position.z > 0) { n.siyrik = 1; o.puan += 15; efekt.yaz("KIL PAYI! +15", 200, 330, 24, "#9fd0ff"); }
    }
    for (const n of xler) {
      if (!n.visible) continue;
      n.position.z += yol; n.x.rotation.y = Math.sin(g.t * 2.6 + n.position.z * .08) * .55; n.x.position.y = 1.05 + Math.sin(g.t * 3 + n.position.z * .2) * .08;
      if (g.nitro) n.position.x += (g.x - n.position.x) * (n.position.z > -14 ? Math.min(1, d * 7) : 0); // nitroda mıknatıs
      if (Math.abs(n.position.z) < 2 + yol && Math.abs(n.position.x - g.x) < 1.6) {
        n.visible = false; g.seri++; const k = 10 + Math.min(10, g.seri); o.puan += k; patla(n.position.x, 1, 0, 5); ton(640 + (g.seri % 10) * 45, .09, "triangle", 1150, .12); efekt.yaz(`+${k}`, 200, 380, 24, "#fff");
        if (!g.nitro && ++g.dolu >= 10) { g.dolu = 0; g.nitro = 4; g.koru = Math.max(g.koru, .01); efekt.yaz("NİTRO!", 200, 290, 58, "#6cc4ff"); ton(110, 1.1, "sawtooth", 420, .12); sevinc(); }
      } else if (n.position.z > 12) n.visible = false;
    }
    if ((g.dogum -= yol) <= 0) {
      const bos = Math.floor(R(0, 3)), zor = Math.min(1, g.yol / 3500);
      SERIT.forEach((x, i) => { if (i !== bos && Math.random() < .5 + zor * .32) { const n = bosta(havuz); if (n) { koy(n, x + R(-.2, .2), -205 + R(-7, 7)); n.siyrik = 0; } } });
      if (Math.random() < .8) for (let i = 0; i < 5; i++) { const n = bosta(xler); if (n) koy(n, SERIT[bos], -190 - i * 6); }
      g.dogum = 58 - zor * 14;
    }
    for (let i = 0; i < KN; i++) { const a = kv[i]; if (a[3] <= 0) continue; a[3] -= d * 1.5; a[1] -= 18 * d; kp[i * 3] += a[0] * d; kp[i * 3 + 1] += a[1] * d; kp[i * 3 + 2] += (a[2] + g.v * .3) * d; if (a[3] <= 0 || kp[i * 3 + 1] < 0) { a[3] = 0; kp[i * 3 + 1] = -99; } }
    kG.attributes.position.needsUpdate = true;
    const hizli = sinir((g.v - 42) / 45, 0, .5);
    for (const m of cizgiler) { m.material.opacity = hizli; m.position.z += (yol * 1.7); if (m.position.z > 8) m.position.set(g.x + sec([-1, 1]) * R(2.4, 6.5), R(.8, 5), R(-70, -40)); }
  };
  function carp(n) {
    n.vurdu = Math.sign(n.position.x - g.x) || 1; patla((n.position.x + g.x) / 2, .8, -1.5, 45); g.sars = 1; ton(150, .45, "sawtooth", 38, .2);
    if (g.nitro) { o.puan += 40; efekt.yaz("UÇURDUN! +40", 200, 300, 34, "#6cc4ff"); return; }
    if (g.koru) return;
    g.can--; g.koru = 2.2; g.seri = 0; g.dolu = 0; g.hiz = Math.max(27, g.hiz * .8); efekt.yaz("ÇARPTIN!", 200, 300, 44);
    if (g.can <= 0) g.son = 1.1;
  }
  o.bas = (x) => { g.tut = [x, g.hx]; };
  o.oynat = (x) => { if (g.tut) g.hx = sinir(g.tut[1] + (x - g.tut[0]) / 26, -4.2, 4.2); };
  o.birak = () => { g.tut = null; };
  o.tus = (y) => { g.hx = sinir(g.hx + y * 1.65, -4.2, 4.2); };
  o.durum = () => `${"♥".repeat(Math.max(0, g.can))}${"♡".repeat(3 - Math.max(0, g.can))}  ${Math.round(g.v * 3.6)} km/sa`;
  o.nitro = () => (g.nitro ? g.nitro / 4 : g.dolu / 10);
  o.bilgi = cizer.info.render;
  let kareler = 0, toplam = 0, once = 0;
  o.ciz = () => {
    // Telefon zorlanıyorsa çözünürlüğü kademeli düşür.
    const z = performance.now(); if (once && z - once < 400) { toplam += z - once; if (++kareler === 45) { if (toplam / 45 > 27 && oran > .8) { oran = Math.max(.8, oran * .8); o.boyut(o.w, o.h); } kareler = toplam = 0; } } once = z;
    ben.position.x = g.x; ben.rotation.set(g.nitro ? -.02 : 0, sinir(-(g.vx || 0) * .022, -.2, .2), sinir((g.vx || 0) * .006, -.05, .05)); ben.position.y = Math.sin(g.t * 31) * .006;
    ben.visible = !(g.koru && !g.nitro && !g.son && Math.floor(g.t * 11) % 2);
    const k = g.nitro ? 1 : 0; alev.forEach((m) => { m.visible = !!k; m.scale.setScalar(R(.75, 1.25)); }); alevHale.visible = !!k; alevHale.material.opacity = R(.5, .8);
    const fov = 68 + sinir((g.v - 27) * .28, 0, 17); if (Math.abs(fov - kamera.fov) > .05) { kamera.fov += (fov - kamera.fov) * .08; kamera.updateProjectionMatrix(); }
    kamera.position.x = g.x * .78 + R(-1, 1) * (g.sars * .22 + (k ? .02 : 0)); kamera.position.y = 2.95 + R(-1, 1) * g.sars * .16; kamera.position.z = 7.9 - (k ? .5 : 0);
    kamera.lookAt(g.x * .86, 1.35, -7); kamera.rotation.z += sinir((g.vx || 0) * -.0022, -.03, .03);
    kubbe.position.x = kamera.position.x; cizer.render(sahne, kamera);
  };
  return o;
}
