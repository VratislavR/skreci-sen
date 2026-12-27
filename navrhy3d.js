// Návrhy G (ostrov v oblakoch) a H (stolík pri lampe) v skutočnom 3D. Modely sú poskladané z jednoduchých tvarov, bez cudzích súborov.
import * as T from 'three';
import { RoundedBoxGeometry } from './js/vendor/RoundedBoxGeometry.js';
import { RoomEnvironment } from './js/vendor/RoomEnvironment.js';
import { DOSKA } from './data.js';
import { ikona } from './js/ikony.js';

const N = DOSKA.length, pokoj = matchMedia('(prefers-reduced-motion: reduce)').matches;
let sem = 7; const nah = () => (sem = (sem * 16807) % 2147483647) / 2147483647; // pevná náhoda: scéna je vždy rovnaká
const mat = (color, roughness = .72, x = {}) => new T.MeshStandardMaterial({ color, roughness, ...x });
const lak = (color, x = {}) => new T.MeshPhysicalMaterial({ color, roughness: .32, clearcoat: .8, clearcoatRoughness: .25, ...x });
const gula = new T.SphereGeometry(1, 36, 24);
function kus(geo, m, [x, y, z] = [0, 0, 0], [sx, sy, sz] = [1, 1, 1], [rx, ry, rz] = [0, 0, 0]) {
  const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; return o;
}
const skupina = (...k) => { const g = new T.Group(); g.add(...k); return g; };
const valec = (a, b, h, s = 32) => new T.CylinderGeometry(a, b, h, s);
const trubka = (body, r) => new T.TubeGeometry(new T.CatmullRomCurve3(body.map(b => new T.Vector3(...b))), 24, r, 10);

// ---------- postavy a predmety ----------
function skrecok3d(farba, dievca) {
  const srst = mat('#eda15b', .85), krem = mat('#fff0d8', .85), ruz = mat('#f2a0ae', .8), cier = lak('#241a16'), saty = mat(farba, .7);
  const g = skupina(
    kus(gula, srst, [0, .52, 0], [.5, .52, .46]), kus(gula, saty, [0, .5, 0], [.53, .4, .49]), kus(gula, srst, [0, 1.16, 0], [.46, .42, .42]),
    kus(gula, krem, [0, 1.06, .2], [.31, .25, .25]), kus(gula, cier, [0, 1.13, .45], [.055, .04, .035]),
    ...[-1, 1].flatMap(k => [kus(gula, srst, [k * .33, 1.5, -.02], [.16, .17, .08]), kus(gula, ruz, [k * .33, 1.5, .04], [.1, .11, .05]),
      kus(gula, cier, [k * .17, 1.24, .37], [.065, .075, .045]), kus(gula, mat('#fff', .3), [k * .17 + .02, 1.27, .412], [.02, .02, .012]),
      kus(gula, ruz, [k * .3, 1.08, .29], [.075, .05, .04]), kus(gula, srst, [k * .44, .62, .24], [.12, .2, .12], [-.7, 0, k * .3]), kus(gula, ruz, [k * .22, .06, .22], [.16, .08, .24])]));
  if (dievca) g.add(kus(gula, saty, [.18, 1.6, .06], [.16, .1, .06], [0, 0, .5]), kus(gula, saty, [.46, 1.56, .06], [.16, .1, .06], [0, 0, -.6]), kus(gula, saty, [.32, 1.57, .08], [.06, .06, .06]));
  return g;
}
// sklenené prasiatko: mince sú naozaj vo vnútri a pribúdajú zospodu
function prasiatko() {
  const sklo = new T.MeshPhysicalMaterial({ color: '#ff9fc3', roughness: .06, clearcoat: 1, transparent: true, opacity: .34, side: T.DoubleSide, depthWrite: false }), ruz = lak('#ff86b0');
  const g = skupina(kus(gula, sklo, [0, 1.35, 0], [1.75, 1.22, 1.22]), kus(valec(.42, .46, .34), ruz, [1.72, 1.36, 0], [1, 1, 1], [0, 0, -Math.PI / 2]),
    ...[-1, 1].flatMap(k => [kus(gula, lak('#c94f7c'), [1.9, 1.38, k * .16], [.05, .1, .07]), kus(gula, lak('#2b1a22'), [1.32, 1.82, k * .62], [.1, .12, .1]),
      kus(new T.ConeGeometry(.34, .62, 24), ruz, [.85, 2.5, k * .62], [1, 1, .5], [k * .35, 0, -.25]), kus(valec(.27, .23, .7), ruz, [.85, .3, k * .6]), kus(valec(.27, .23, .7), ruz, [-.85, .3, k * .6])]),
    kus(new T.TorusGeometry(.2, .07, 12, 30, 5), ruz, [-1.85, 1.6, 0], [1, 1, 1], [0, 1.2, 0]), kus(new RoundedBoxGeometry(.95, .1, .24, 4, .05), lak('#a83c64'), [-.1, 2.56, 0]));
  const miesta = [];
  for (let y = .32; y < 2.3; y += .125) for (let a = 0, r = 0; r < 1.6; a += 2.4, r += .045) {
    const x = Math.cos(a) * r, z = Math.sin(a) * r * .75; if ((x / 1.6) ** 2 + ((y - 1.35) / 1.1) ** 2 + (z / 1.08) ** 2 < .86) miesta.push([x, y + nah() * .05, z]);
  }
  const mince = new T.InstancedMesh(valec(.2, .2, .055, 22), new T.MeshPhysicalMaterial({ color: '#ffc02e', metalness: .55, roughness: .28, emissive: '#8a4b00', emissiveIntensity: .35 }), miesta.length);
  const o = new T.Object3D();
  miesta.forEach(([x, y, z], i) => { o.position.set(x, y, z); o.rotation.set(nah() * .9 - .45, nah() * 3, nah() * .9 - .45); o.updateMatrix(); mince.setMatrixAt(i, o.matrix); });
  g.add(mince); g.userData.napln = p => { mince.count = Math.round(miesta.length * p); };
  return g;
}
function bicykel() {
  const guma = mat('#33384a', .6), ram = lak('#ff5b4d'), kov = mat('#e9edf2', .3, { metalness: .5 });
  const koleso = x => skupina(kus(new T.TorusGeometry(.5, .07, 12, 40), guma, [x, .55, 0]), kus(gula, kov, [x, .55, 0], [.08, .08, .08]), ...[0, 1, 2, 3].map(i => kus(valec(.012, .012, .96, 6), kov, [x, .55, 0], [1, 1, 1], [0, 0, i * Math.PI / 4])));
  return skupina(koleso(-.8), koleso(.8), ...[[[-.8, .55, 0], [-.3, 1.2, 0]], [[-.3, 1.2, 0], [0, .5, 0]], [[-.8, .55, 0], [0, .5, 0]], [[0, .5, 0], [.6, 1.22, 0]], [[-.3, 1.2, 0], [.6, 1.22, 0]], [[.8, .55, 0], [.55, 1.5, 0]]].map(b => kus(trubka(b, .055), ram)),
    kus(gula, guma, [-.36, 1.32, 0], [.24, .07, .13]), kus(trubka([[.62, 1.48, -.35], [.5, 1.55, 0], [.62, 1.48, .35]], .045), guma), kus(new RoundedBoxGeometry(.42, .3, .5, 3, .06), mat('#e7b56d', .9), [.95, 1.3, 0]));
}

// ---------- políčka: hrubé žetóny, navrchu nakreslená ikona a suma ----------
const krivka = new T.CatmullRomCurve3(Array.from({ length: 60 }, (_, i) => { const a = -2.2 + i / 60 * 2 * Math.PI, v = 1 + .045 * Math.sin(4 * a + .6); return new T.Vector3(8.9 * Math.cos(a) * v, 0, 5.55 * Math.sin(a) * v); }), true);
const bod = i => krivka.getPointAt((i % N) / N);
async function obrazok(f, napis) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), im = new Image();
  im.src = 'data:image/svg+xml,' + encodeURIComponent(ikona(f.ikona, 'xmlns="http://www.w3.org/2000/svg" width="150" height="150"').replaceAll('var(--ink, #2b2b2b)', '#2a2340').replaceAll('var(--ink)', '#2a2340'));
  await im.decode(); x.drawImage(im, 55, 14, 146, 146);
  x.font = '800 68px "Baloo 2"'; x.textAlign = 'center'; x.fillStyle = '#2a2340'; x.fillText(napis, 128, 226, 236);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
async function politka(farby, napis) {
  const g = new T.Group(), geo = new RoundedBoxGeometry(1.36, .36, 1.36, 6, .15), pl = new T.PlaneGeometry(1.26, 1.26); g.userData.kusy = [];
  await Promise.all(DOSKA.map(async (f, i) => {
    const p = bod(i), k = skupina(kus(geo, lak(farby[f.t], { roughness: .5, clearcoat: .4 }))); k.position.set(p.x, .2, p.z); k.rotation.x = .1;
    const vrch = new T.Mesh(pl, new T.MeshBasicMaterial({ map: await obrazok(f, napis(f)), transparent: true, toneMapped: false })); vrch.rotation.x = -Math.PI / 2; vrch.position.y = .19; k.add(vrch); g.add(k); g.userData.kusy[i] = k;
  }));
  return g;
}
const tvarOstrova = (rx, rz, v) => new T.Shape(Array.from({ length: 90 }, (_, i) => { const a = i / 90 * 2 * Math.PI, k = 1 + v * Math.sin(4 * a - .6) + v * .5 * Math.sin(7 * a + 1); return new T.Vector2(rx * Math.cos(a) * k, rz * Math.sin(a) * k); }));
function doska(rx, rz, h, m, y, v = .035, b = .3) { // vrch dosky je vo výške y
  const o = kus(new T.ExtrudeGeometry(tvarOstrova(rx, rz, v), { depth: h, bevelSize: b, bevelThickness: b, bevelSegments: 6, curveSegments: 60 }), m); o.rotation.x = -Math.PI / 2; o.position.y = y - h - b; return o;
}

// ---------- G · ostrov v oblakoch ----------
function ostrov(sc, zij) {
  sc.add(doska(10.7, 7.2, .5, mat('#86c95f', .95), 0), doska(10.5, 6.95, .9, mat('#a9713f', .95), -.75, .05), doska(8.6, 4.9, 1.2, mat('#8c5a33', 1), -2.1, .08), doska(5.4, 2.9, 1.4, mat('#734626', 1), -3.8, .1));
  const chod = new T.Shape(krivka.getSpacedPoints(120).map(p => new T.Vector2(p.x * 1.115, -p.z * 1.17))); chod.holes.push(new T.Path(krivka.getSpacedPoints(120).map(p => new T.Vector2(p.x * .885, -p.z * .81))));
  const ch = kus(new T.ExtrudeGeometry(chod, { depth: .05, bevelSize: .03, bevelThickness: .03 }), mat('#f3dcae', .95)); ch.rotation.x = -Math.PI / 2; sc.add(ch);
  const strom = (x, z, k, c = '#3f9d57') => { const l = mat(c, .9), s = skupina(kus(valec(.12, .18, .9, 12), mat('#8a5a3b', .9), [0, .45, 0]), kus(gula, l, [0, 1.35, 0], [.62, .6, .62]), kus(gula, l, [-.38, 1.1, .12], [.42, .4, .42]), kus(gula, l, [.4, 1.16, .05], [.44, .42, .44]), kus(gula, mat('#66bd6d', .9), [.08, 1.72, .12], [.4, .36, .4]));
    for (let i = 0; i < 6; i++) s.add(kus(gula, lak('#ff6b57'), [Math.cos(i * 2.1) * .5, 1.1 + (i % 3) * .24, .34 + .16 * Math.sin(i)], [.075, .075, .075])); s.position.set(x, 0, z); s.scale.setScalar(k); zij.push(t => { s.rotation.z = Math.sin(t * .9 + x) * .025; }); sc.add(s); };
  const dom = (x, z, k, st, sten, ry) => { const strecha = new T.CylinderGeometry(1.02, 1.02, 1.55, 3), s = skupina(kus(new RoundedBoxGeometry(1.4, 1.1, 1.3, 4, .08), mat(sten, .85), [0, .55, 0]), kus(strecha, mat(st, .7), [0, 1.42, 0], [1, 1, .62], [Math.PI / 2, 0, 0]), kus(new RoundedBoxGeometry(.38, .62, .08, 3, .04), mat('#7d4a2d'), [0, .33, .66]), kus(gula, mat('#ffd257'), [.12, .33, .72], [.03, .03, .03]), kus(valec(.12, .12, .5, 12), mat('#c98063'), [.38, 1.85, -.2]));
    for (const k2 of [-1, 1]) s.add(kus(new RoundedBoxGeometry(.28, .3, .06, 3, .03), mat('#fff'), [k2 * .46, .68, .65]), kus(new RoundedBoxGeometry(.2, .22, .06, 3, .02), lak('#8fd8f5'), [k2 * .46, .68, .67]));
    s.position.set(x, 0, z); s.scale.setScalar(k); s.rotation.y = ry; sc.add(s); };
  dom(-5.7, -.75, .74, '#ef5342', '#fff0d2', .3); dom(-4.2, -1.65, .66, '#3f86c4', '#ffe3c7', .05); dom(4, -1.75, .7, '#f5a02c', '#fdf3dc', -.25);
  strom(-6.6, .8, .66); strom(5.5, -1.1, .72, '#37954f'); strom(6.5, .3, .6); strom(-2.7, -2.15, .56); strom(2.6, -2.15, .54, '#4aa861');
  const voda = kus(new T.CircleGeometry(1, 48), new T.MeshPhysicalMaterial({ color: '#4fc1e8', roughness: .08, clearcoat: 1 }), [-3.9, .05, 1.35], [1.75, 1.05, 1], [-Math.PI / 2, 0, 0]);
  sc.add(voda, kus(new T.TorusGeometry(1, .07, 12, 60), mat('#f3dcae'), [-3.9, .03, 1.35], [1.8, 1.1, 1], [-Math.PI / 2, 0, 0]));
  const kac = skupina(kus(gula, mat('#ffd84d'), [0, .16, 0], [.26, .18, .18]), kus(gula, mat('#ffd84d'), [.2, .38, 0], [.13, .13, .13]), kus(new T.ConeGeometry(.05, .14, 12), mat('#ff8b3d'), [.36, .36, 0], [1, 1, 1], [0, 0, -Math.PI / 2])); kac.position.set(-4, .04, 1.3); sc.add(kac); zij.push(t => { kac.position.x = -4 + Math.sin(t * .4) * .7; kac.rotation.y = Math.cos(t * .4) > 0 ? 0 : Math.PI; });
  for (let i = 0; i < 90; i++) { const a = nah() * 6.28, von = i % 3 === 0, k = von ? 1.145 : .15 + nah() * .55, p = krivka.getPointAt(a / 6.29), x = p.x * k, z = p.z * (von ? 1.215 : k); if (Math.abs(x) < 2.5 && Math.abs(z) < 1.9 || ((x + 3.9) / 2) ** 2 + ((z - 1.35) / 1.3) ** 2 < 1) continue;
    const c = ['#ff7da5', '#ffffff', '#ffd23f', '#b18cff', '#ff8f5a'][i % 5], kv = skupina(kus(valec(.018, .018, .24, 6), mat('#3f9d57'), [0, .12, 0]), ...[0, 1, 2, 3, 4].map(j => kus(gula, mat(c), [Math.cos(j * 1.257) * .075, .26, Math.sin(j * 1.257) * .075], [.055, .035, .055])), kus(gula, mat('#ffc02e'), [0, .28, 0], [.045, .035, .045])); kv.position.set(x, 0, z); kv.scale.setScalar(1 + nah() * .5); sc.add(kv); }
  sc.add(kus(valec(2.3, 2.5, .28, 64), mat('#fff4dc'), [0, .12, 0]), kus(valec(1.15, 1.25, .24, 48), mat('#fff4dc'), [4.35, .1, 1.1]));
  const obl = mat('#ffffff', 1, { emissive: '#cfe4ff', emissiveIntensity: .25 });
  [[-13, -2, -7, 1.7], [12.5, -1.5, -8, 1.9], [-11.5, -4, 5, 1.8], [12, -4.5, 4.5, 2.1], [2, -5, 8.5, 1.6], [-3, -3, -10, 1.7]].forEach(([x, y, z, k], n) => { const o = skupina(...[[0, 0, 0, 1], [-1, -.2, .1, .7], [1, -.15, 0, .78], [.4, .35, -.2, .7], [-.45, .25, .2, .65]].map(([a, b, c, r]) => { const m = kus(gula, obl, [a, b, c], [r, r * .72, r * .8]); m.castShadow = false; return m; })); o.scale.setScalar(k); o.position.set(x, y, z); sc.add(o); zij.push(t => { o.position.x = x + Math.sin(t * .12 + n) * .9; }); });
}

// ---------- H · stolík pri lampe ----------
function drevo(a, b, pocet) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = a; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 420; i++) { const y = nah() * 1024; x.strokeStyle = b; x.globalAlpha = .04 + nah() * .1; x.lineWidth = 1 + nah() * 4; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(340, y + nah() * 26 - 13, 680, y + nah() * 26 - 13, 1024, y); x.stroke(); }
  x.globalAlpha = .5; x.fillStyle = b; for (let i = 0; i < pocet; i++) x.fillRect(0, i * 1024 / pocet, 1024, 3);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; return t;
}
function stolik(sc, zij) {
  const dt = drevo('#a8693c', '#5b2f16', 4); dt.repeat.set(2, 2); const st = kus(new T.PlaneGeometry(70, 50), new T.MeshStandardMaterial({ map: dt, roughness: .55 }), [0, -.95, 0], [1, 1, 1], [-Math.PI / 2, 0, 0]); st.castShadow = false;
  const dt2 = drevo('#e3b27a', '#a56a36', 0); dt2.repeat.set(.1, .1);
  sc.add(st, doska(10.35, 6.95, .45, new T.MeshStandardMaterial({ map: dt2, roughness: .5 }), 0, .012, .22));
  const latka = kus(new T.ExtrudeGeometry(new T.Shape(krivka.getSpacedPoints(90).map(p => new T.Vector2(p.x * .855, -p.z * .765))), { depth: .02, bevelSize: .04, bevelThickness: .03 }), mat('#22666b', 1)); latka.rotation.x = -Math.PI / 2; latka.position.y = .02; sc.add(latka);
  for (let i = 0; i < 90; i++) { const p = krivka.getPointAt(i / 90); sc.add(kus(gula, mat('#ffe3b0'), [p.x * .825, .1, p.z * .725], [.07, .03, .035], [0, -Math.atan2(p.z, p.x) + 1.57, 0])); } // prešívanie po okraji látky
  const hviezda = (x, z, k, c) => { const s = new T.Shape(Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? .45 : 1, a = i * Math.PI / 5 + .3; return new T.Vector2(Math.cos(a) * r, Math.sin(a) * r); })); sc.add(kus(new T.ExtrudeGeometry(s, { depth: .12, bevelSize: .12, bevelThickness: .08, bevelSegments: 4 }), mat(c, .8), [x, .1, z], [k, k, k], [-Math.PI / 2, 0, 0])); };
  [[-5.6, -1.2, .3, '#ffd166'], [-4.4, 1.7, .22, '#ff9c8a'], [-3.3, -2, .24, '#fff0d2'], [5.9, -.6, .24, '#ff9c8a'], [3, -2.1, .28, '#ffd166'], [-6, .9, .2, '#fff0d2'], [2.9, 2, .2, '#fff0d2'], [-3, .4, .18, '#ffd166']].forEach(h => hviezda(...h));
  sc.add(kus(valec(2.35, 2.45, .2, 64), mat('#ffd7a0', .9), [0, .12, 0]), kus(valec(1.2, 1.25, .2, 48), mat('#ffd7a0', .9), [4.35, .12, .9]));
  // hrnček s kakaom, koláčiky, knižky, ceruzky, žiarovky
  sc.add(kus(valec(1, .85, 1.7, 48, 1), lak('#5aa7c7'), [-11, -.1, -5.4]), kus(valec(.86, .86, .05), mat('#6b3a22', .35), [-11, .77, -5.4]), kus(new T.TorusGeometry(.5, .14, 14, 40), lak('#5aa7c7'), [-9.85, -.05, -5.4]), kus(new RoundedBoxGeometry(.36, .26, .36, 4, .1), mat('#fff'), [-11.2, .86, -5.3], [1, 1, 1], [0, .4, .1]), kus(new RoundedBoxGeometry(.34, .26, .34, 4, .1), mat('#ffd9e4'), [-10.75, .86, -5.6]));
  sc.add(kus(valec(1.7, 1.3, .16, 56), lak('#fff6e6'), [10.6, -.85, 5.1])); [[10, 4.8, 0], [11.1, 5.4, 0], [10.8, 4.5, .28]].forEach(([x, z, y], n) => { sc.add(kus(valec(.62, .66, .24, 36), mat('#d9964f', .9), [x, -.62 + y, z], [1, 1, 1], [y, 0, 0])); for (let i = 0; i < 6; i++) sc.add(kus(gula, mat('#5a2f1d', .5), [x + Math.cos(i * 2.4 + n) * .36, -.5 + y, z + Math.sin(i * 2.4 + n) * .34], [.085, .05, .085])); });
  [['#e4604e', 0], ['#f3b544', .42], ['#4b9c8e', .84]].forEach(([c, y], i) => sc.add(kus(new RoundedBoxGeometry(3, .36, 2.1, 3, .06), mat(c, .7), [-10.9 + i * .12, -.75 + y, 5.2], [1, 1, 1], [0, .25 - i * .16, 0]), kus(new T.BoxGeometry(2.9, .26, 2.1), mat('#fff6e0'), [-10.85 + i * .12, -.75 + y, 5.24], [1, 1, 1], [0, .25 - i * .16, 0])));
  [['#ff6b57', 6.1, 7.9, .12], ['#4aa3df', 4.2, 8.15, -.08], ['#ffc53d', -5, 8, .05]].forEach(([c, x, z, r]) => { const p = skupina(kus(valec(.13, .13, 2.6, 6), lak(c), [0, 0, 0], [1, 1, 1], [0, 0, Math.PI / 2]), kus(new T.ConeGeometry(.13, .38, 6), mat('#f6d7a7'), [1.49, 0, 0], [1, 1, 1], [0, 0, -Math.PI / 2]), kus(new T.ConeGeometry(.05, .14, 6), mat(c), [1.62, 0, 0], [1, 1, 1], [0, 0, -Math.PI / 2])); p.position.set(x, -.8, z); p.rotation.y = r; sc.add(p); });
  const zc = document.createElement('canvas'); zc.width = zc.height = 128; const zx = zc.getContext('2d'), gr = zx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#ffe9b0cc'); gr.addColorStop(.3, '#ffbe5a55'); gr.addColorStop(1, '#ffbe5a00'); zx.fillStyle = gr; zx.fillRect(0, 0, 128, 128);
  const ziara = new T.CanvasTexture(zc), svet = [], plocha = new T.PlaneGeometry(1, 1);
  const kov = lak('#e8604c'), tienidlo = new T.MeshStandardMaterial({ color: '#ffd98f', emissive: '#ffb347', emissiveIntensity: .9, side: T.DoubleSide, roughness: .8 }); // lampa vpravo hore
  const lampa = skupina(kus(valec(1, 1.15, .22, 48), kov, [0, .1, 0]), kus(valec(.1, .1, 2.3, 16), kov, [0, 1.25, 0]), kus(valec(.75, 1.45, 1.35, 48, 1), tienidlo, [0, 2.75, 0]), kus(valec(.78, .78, .07, 48), kov, [0, 3.42, 0]), kus(gula, new T.MeshBasicMaterial({ color: '#fff6d8' }), [0, 2.4, 0], [.34, .4, .34]));
  lampa.traverse(o => { o.castShadow = false; }); lampa.position.set(11.3, -.95, -5.6); const luz = new T.Mesh(plocha, new T.MeshBasicMaterial({ map: ziara, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); luz.rotation.x = -Math.PI / 2; luz.position.set(11, -.92, -5.2); luz.scale.set(17, 13, 1); sc.add(lampa, luz);
  for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283, x = 10.95 * Math.cos(a) + .25 * Math.sin(a * 9), z = 7.55 * Math.sin(a) + .2 * Math.cos(a * 7), z2 = new T.Mesh(plocha, new T.MeshBasicMaterial({ map: ziara, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); z2.rotation.x = -Math.PI / 2; z2.position.set(x, -.93, z); svet.push(z2); sc.add(z2, kus(gula, new T.MeshBasicMaterial({ color: '#fff1c4' }), [x, -.78, z], [.12, .16, .12])); }
  zij.push(t => svet.forEach((o, i) => { o.scale.setScalar(2 + .45 * Math.sin(t * 1.6 + i * 1.9)); }));
}

const SVETY = {
  g: { farby: { P: '#8be39a', E: '#ff9483', D: '#ffc55c', S: '#bfa6ff', R: '#ffa9cd', T: '#86d0ff', O: '#d5dae6', V: '#ffe35e' }, stavaj: ostrov, sen: [4.35, .22, 1.1],
    svetla: [['#e6f4ff', '#8fc46a', .8], ['#fff0cc', 2.1, [-9, 17, 9]], ['#bcdcff', .5, [10, 8, -8]]], prostredie: .3, expozicia: .92 },
  h: { farby: { P: '#9fe0a0', E: '#ff9d86', D: '#ffcb72', S: '#c9b2f2', R: '#ffb5cd', T: '#9bd3ee', O: '#d8d0c8', V: '#ffe07a' }, stavaj: stolik, sen: [4.35, .22, .9],
    svetla: [['#ffd9ac', '#4a2a3a', .6], ['#ffc684', 2.5, [11, 14, -7]], ['#7f9bff', .7, [-12, 9, 6]]], prostredie: .25, expozicia: 1.08 },
};

export async function scena(host, ktory, stav, napis) {
  sem = 7; const w = SVETY[ktory], r = new T.WebGLRenderer({ antialias: true, alpha: true }); // bez WebGL vyhodí chybu, navrhy.js ukáže správu
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = w.expozicia; host.append(r.domElement);
  const sc = new T.Scene(), zij = [], pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), .04).texture; sc.environmentIntensity = w.prostredie;
  const [obl, slnko, protis] = w.svetla; sc.add(new T.HemisphereLight(...obl));
  const s1 = new T.DirectionalLight(slnko[0], slnko[1]); s1.position.set(...slnko[2]); s1.castShadow = true; s1.shadow.mapSize.set(2048, 2048); s1.shadow.radius = 5; s1.shadow.normalBias = .04; Object.assign(s1.shadow.camera, { left: -15, right: 15, top: 12, bottom: -12, near: 1, far: 50 });
  const s2 = new T.DirectionalLight(protis[0], protis[1]); s2.position.set(...protis[2]); sc.add(s1, s2);
  await document.fonts.load('800 68px "Baloo 2"', 'č€'); w.stavaj(sc, zij);
  const pol = await politka(w.farby, napis); sc.add(pol);
  const pras = prasiatko(); pras.position.set(-.1, .26, 0); pras.rotation.y = -.35; sc.add(pras);
  const bic = bicykel(); bic.position.set(...w.sen); bic.rotation.y = -.45; bic.scale.setScalar(1.05); sc.add(bic); zij.push(t => { bic.position.y = w.sen[1] + .08 + Math.sin(t * 1.3) * .06; });
  const kruh = new T.Mesh(new T.TorusGeometry(.98, .08, 12, 60), new T.MeshBasicMaterial({ color: '#ffffff' })); kruh.rotation.x = -Math.PI / 2; sc.add(kruh);
  const hraci = [skrecok3d('#e5383b'), skrecok3d('#2f80d8', true)]; hraci.forEach(h => { h.scale.setScalar(.92); sc.add(h); });
  const miesto = i => { const p = bod(i), v = p.clone().setY(0).normalize(); return new T.Vector3(p.x + v.x * .62, .37, p.z + v.z * .62 - .12); }; // stojí pri vonkajšom okraji políčka
  const teraz = () => [stav.pole, stav.kamos]; const poz = teraz().map(miesto); hraci.forEach((h, i) => h.position.copy(poz[i]));
  const kam = new T.PerspectiveCamera(30, 1, .5, 120), ciel = new T.Vector3(), smer = new T.Vector3(0, 1.08, 1).normalize(); let vzd = 30, naVysku = false;
  const velkost = () => { const a = host.clientWidth, b = host.clientHeight; if (!a || !b) return; r.setSize(a, b, false); kam.aspect = a / b; naVysku = a / b < 1; const t = Math.tan(15 * Math.PI / 180); const uzke = a <= 1100; vzd = naVysku ? 24 : Math.max(11.6 / (t * a / b), 7.6 / t / (uzke ? .8 : .92)); kam.setViewOffset(a, b, 0, b * (naVysku ? .14 : uzke ? .1 : .055), a, b); };
  const ro = new ResizeObserver(velkost); ro.observe(host); velkost();
  let skok = 1, naplnene = -1, vnutri = 0, bezi = true, pred = performance.now(); const zdroj = poz.map(p => p.clone());
  const snimka = cas => {
    if (!bezi) return; if (!host.isConnected) { zastav(); return; }
    const dt = Math.min(.05, (cas - pred) / 1000), t = pokoj ? 0 : cas / 1000; pred = cas;
    skok = Math.min(1, skok + dt / .24); const e = skok * skok * (3 - 2 * skok);
    hraci.forEach((h, i) => { h.position.lerpVectors(zdroj[i], poz[i], pokoj ? 1 : e); if (!i && !pokoj) h.position.y += Math.sin(e * Math.PI) * .9; if (skok === 1 && !pokoj) h.scale.y = .92 + Math.sin(t * 2.4 + i) * .012; });
    kruh.position.set(bod(stav.pole).x, .24, bod(stav.pole).z); pol.userData.kusy.forEach((k, i) => { k.position.y += ((i === stav.pole ? .1 : .2) - k.position.y) * .25; });
    const chcem = Math.min(1, stav.pras / stav.cena); vnutri += (chcem - vnutri) * (pokoj ? 1 : .08); if (Math.abs(vnutri - naplnene) > .002) { naplnene = vnutri; pras.userData.napln(vnutri); }
    zij.forEach(f => f(t));
    const kde = naVysku ? hraci[0].position.clone().setY(0).multiplyScalar(.72) : new T.Vector3(0, 0, .1); ciel.lerp(kde, pokoj || !cas ? 1 : .06); kam.position.copy(smer).multiplyScalar(vzd).add(ciel); kam.lookAt(ciel);
    r.render(sc, kam); requestAnimationFrame(snimka);
  };
  function zastav() { bezi = false; ro.disconnect(); sc.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); pm.dispose(); r.dispose(); }
  requestAnimationFrame(snimka);
  return { zmena() { const n = teraz().map(miesto); if (n.some((p, i) => p.distanceTo(poz[i]) > .01)) { hraci.forEach((h, i) => zdroj[i].copy(h.position)); n.forEach((p, i) => poz[i].copy(p)); skok = 0; } }, zastav };
}
