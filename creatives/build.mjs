/* =====================================================================
   CREATIVE-GENERATOR · Hofner Hebetechnik GmbH
   ---------------------------------------------------------------------
   Rendert alle Meta-Ads-Creatives und die beiden Facebook-Bilder aus
   einer Config – im CI der Karriereseite (gleiche Farben, gleiche
   Schrift Roboto, gleiches Schrägstreifen-Motiv aus der Logo-Kursive).

     node creatives/build.mjs            alle Dateien rendern
     node creatives/build.mjs --check    zusätzlich Vorschauen mit
                                         Safe-Zones (nur zur Kontrolle,
                                         landen in creatives/.check/)

   Verwendet ausschließlich Material aus bilder/:
     - Logo: bilder/hofner-logo-original.png – unverändert aus dem
       Logo-PDF des Kunden (nicht nachgebaut, nicht eingefärbt,
       Seitenverhältnis bleibt erhalten; steht immer auf Weiß)
     - Fotos: siehe MOTIVE unten

   Neues Format: in FORMATE ergänzen. Neues Motiv: in MOTIVE ergänzen.
   ===================================================================== */

import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { readFileSync, existsSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE  = dirname(fileURLToPath(import.meta.url));
const ROOT  = join(HERE, '..');
const TMP   = join(HERE, '.render.html');
const CHECK = process.argv.includes('--check');
const CHECK_DIR = join(HERE, '.check');

/* ---------- CI (identisch mit dem :root-Block in index.html) ---------- */
const CI = {
  brand:     '#0039ff',   // Blau, direkt aus dem Original-Logo
  brandSoft: '#9db2ff',   // helles Blau auf Anthrazit
  ink:       '#2e3141',   // Anthrazit der Website
  inkDeep:   '#1c1f2c',
  gray:      '#757575',   // Logo-Grau dunkel
  grayLight: '#a9a9a9'    // Logo-Grau hell
};

/* ---------- Schrift lokal einbetten (Roboto, variable Schrift) ---------- */
const b64 = f => readFileSync(join(HERE, 'fonts', f)).toString('base64');
const FONTS =
  `@font-face{font-family:Roboto;font-style:normal;font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${b64('roboto-latin-var-normal.woff2')}) format('woff2')}\n` +
  `@font-face{font-family:Roboto;font-style:italic;font-weight:100 900;font-display:block;src:url(data:font/woff2;base64,${b64('roboto-latin-var-italic.woff2')}) format('woff2')}`;

/* Bilder relativ referenzieren (Render-Datei liegt in creatives/). */
function bild(rel){
  if (!existsSync(join(ROOT, rel))) throw new Error(`Bild fehlt: ${rel}`);
  return '../' + rel.split('/').map(encodeURIComponent).join('/');
}
const LOGO = bild('bilder/hofner-logo-original.png');

const BENEFITS = ['Weihnachts- &amp; Urlaubsgeld', 'Flexible Urlaubsregelung', 'Zertifizierte Schulungen'];
const CHECK_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const ARROW_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;

/* ---------- Motive ----------
   Drei Ansätze, alle auf Qualität statt Masse ausgelegt: Jedes Motiv
   nennt die Zielgruppe bzw. die Hürde, damit sich Unpassende gar nicht
   erst angesprochen fühlen. */
const MOTIVE = [
  {
    key: 'stelle',          // 1 · Stelle direkt ansprechen
    foto: 'bilder/team-palfinger-clark.jpg',
    pos: { '4x5': '50% 40%', '9x16': '57% 50%' },
    eyebrow: 'Wir stellen ein · Friedberg-Derching',
    head: 'Werkstattleiter <i>(m/w/d)</i><br><span class="akzent">gesucht.</span>',
    sub: 'Für Kfz-Mechatroniker, Kfz-Mechaniker und Landmaschinenmechaniker mit Elektrik-Erfahrung, die ein Service-Team führen wollen.',
    chips: BENEFITS,
    cta: 'In 60 Sekunden bewerben'
  },
  {
    key: 'check',           // 2 · Qualifizierer: nennt die K.-o.-Kriterien
    foto: 'bilder/kran-fernbedienung-team.jpg',
    pos: { '4x5': '50% 30%', '9x16': '32% 20%' },
    eyebrow: 'Werkstattleiter (m/w/d) · Passt das zu dir?',
    head: 'Du kannst mehr<br>als <span class="akzent">schrauben?</span>',
    liste: [
      'Ausbildung als Kfz-Mechatroniker, Kfz-Mechaniker oder Landmaschinenmechaniker',
      'Erfahrung mit Lkw, Bau- oder Landmaschinen – inklusive Kfz-Elektrik',
      'Lust, ein Service-Team zu führen und Gewerbekunden zu betreuen'
    ],
    cta: 'Dann sollten wir reden'
  },
  {
    key: 'werkstatt',       // 3 · Problem → Lösung
    foto: 'bilder/servicewagen-werkstatt.jpg',
    pos: { '4x5': '50% 45%', '9x16': '48% 50%' },
    eyebrow: 'Immer nur ausführen statt entscheiden?',
    head: 'Führe<br><span class="akzent">unsere Werkstatt.</span>',
    sub: 'Als Werkstattleiter (m/w/d) führst du das Service-Team – von der Fahrzeugannahme bis zur Endkontrolle an Ladekranen, Abroll- und Absetzkippern.',
    chips: BENEFITS,
    cta: 'Jetzt bewerben'
  }
];

/* ---------- Formate ----------
   9:16: Oben (Profilzeile/Fortschrittsbalken) und unten ca. 330 px
   (CTA-Leiste, Bildunterschrift) überdecken Stories/Reels den Inhalt.
   Das Foto beginnt deshalb erst bei 170 px (darüber nur Deko), Text und
   Logo enden spätestens 330 px über der Unterkante.
   Das Logo steht in allen Formaten unten rechts neben dem CTA – so
   verdeckt es nie ein Gesicht im Foto. */
const FORMATE = {
  '4x5':  { w:1080, h:1350, fotoTop:0,   foto:600, topSlant:0,  slant:90,  padX:72, inhaltTop:636, padBottom:70,  logoH:58, headPx:80, subPx:31, chipPx:25, ctaPx:34, listePx:30 },
  '9x16': { w:1080, h:1920, fotoTop:170, foto:690, topSlant:70, slant:110, padX:80, inhaltTop:898, padBottom:330, logoH:60, headPx:84, subPx:34, chipPx:27, ctaPx:36, listePx:33 }
};

/* ---------- Template: Creative ---------- */
function creativeHtml(m, fk, f){
  const chips = m.chips ? `<div class="chips">${m.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>` : '';
  const liste = m.liste ? `<ul class="liste">${m.liste.map(l => `<li><span class="haken">${CHECK_SVG}</span><span>${l}</span></li>`).join('')}</ul>` : '';
  const sub   = m.sub ? `<p class="sub">${m.sub}</p>` : '';
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px}
body{font-family:Roboto,sans-serif;color:#fff;position:relative;overflow:hidden;
  background:linear-gradient(160deg,${CI.inkDeep} 0%,${CI.ink} 55%,#373c52 100%)}
/* Foto oben mit schräger Unterkante (Kursive des Logos) + blaue Kante */
.foto,.band,.band2{position:absolute;left:0;right:0;top:${f.fotoTop}px}
.foto{height:${f.foto}px;background:url('${bild(m.foto)}') ${m.pos[fk]}/cover no-repeat;
  clip-path:polygon(0 ${f.topSlant}px,100% 0,100% calc(100% - ${f.slant}px),0 100%);z-index:3}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,22,32,.18) 0%,rgba(20,22,32,0) 30%,rgba(20,22,32,0) 75%,rgba(20,22,32,.25) 100%)}
.band{height:${f.foto + 18}px;background:${CI.brand};clip-path:polygon(0 ${f.topSlant}px,100% 0,100% calc(100% - ${f.slant}px),0 100%);z-index:2}
.band2{height:${f.foto + 30}px;background:${CI.grayLight};opacity:.5;clip-path:polygon(0 ${f.topSlant}px,100% 0,100% calc(100% - ${f.slant}px),0 100%);z-index:1}
/* 9:16: Deko-Streifen im oberen Bereich (dort liegt die Story-Kopfzeile) */
.deko-oben{position:absolute;left:-40px;top:0;width:60%;height:${f.fotoTop + f.topSlant}px;z-index:0;display:${f.fotoTop ? 'block' : 'none'};
  background:repeating-linear-gradient(105deg,transparent 0 44px,rgba(0,57,255,.26) 44px 56px,transparent 56px 100px,rgba(169,169,169,.10) 100px 108px);
  transform:skewX(-14deg);-webkit-mask-image:linear-gradient(270deg,transparent,#000 70%)}
/* Deko-Streifen unten rechts, wie Hero und Mid-CTA der Seite */
.deko{position:absolute;right:-60px;bottom:0;width:46%;height:${f.h - f.fotoTop - f.foto}px;z-index:0;
  background:repeating-linear-gradient(105deg,transparent 0 44px,rgba(0,57,255,.30) 44px 56px,transparent 56px 100px,rgba(169,169,169,.10) 100px 108px);
  transform:skewX(-14deg);-webkit-mask-image:linear-gradient(90deg,transparent,#000 70%)}
.fuss{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:24px}
.logo{flex:0 0 auto;background:#fff;border-radius:14px;padding:${Math.round(f.logoH*.27)}px ${Math.round(f.logoH*.34)}px;box-shadow:0 14px 40px rgba(0,0,0,.30)}
.logo img{display:block;height:${f.logoH}px;width:auto}
.inhalt{position:absolute;z-index:4;left:${f.padX}px;right:${f.padX}px;top:${f.inhaltTop}px;bottom:${f.padBottom}px;
  display:flex;flex-direction:column}
.eyebrow{display:flex;align-items:center;gap:14px;font-weight:700;font-size:${Math.round(f.subPx*.82)}px;letter-spacing:.09em;
  text-transform:uppercase;color:${CI.brandSoft};margin-bottom:${Math.round(f.headPx*.26)}px}
.eyebrow .dot{width:13px;height:13px;border-radius:50%;background:#4d74ff;box-shadow:0 0 0 6px rgba(77,116,255,.3);flex:0 0 auto}
h1{font-weight:900;font-size:${f.headPx}px;line-height:1.04;letter-spacing:-.02em}
h1 i{font-style:italic;color:${CI.brandSoft};font-weight:900}
h1 .akzent{color:${CI.brandSoft}}
.sub{margin-top:${Math.round(f.headPx*.3)}px;font-weight:400;font-size:${f.subPx}px;line-height:1.4;color:#e3e7f1}
.chips{display:flex;flex-wrap:wrap;gap:12px;margin-top:${Math.round(f.headPx*.36)}px}
.chip{font-weight:700;font-size:${f.chipPx}px;padding:11px 20px;border-radius:999px;
  background:rgba(0,57,255,.20);border:2px solid rgba(120,150,255,.55);color:#e9eeff}
.liste{list-style:none;margin-top:${Math.round(f.headPx*.34)}px;display:grid;gap:${Math.round(f.listePx*.62)}px}
.liste li{display:flex;align-items:flex-start;gap:18px;font-weight:500;font-size:${f.listePx}px;line-height:1.3;color:#eef1f8}
.haken{flex:0 0 ${f.listePx+10}px;height:${f.listePx+10}px;border-radius:9px;background:${CI.brand};display:grid;place-items:center;margin-top:1px}
.haken svg{width:${Math.round(f.listePx*.72)}px;height:${Math.round(f.listePx*.72)}px}
.cta{display:inline-flex;align-items:center;gap:16px;
  background:${CI.brand};color:#fff;font-weight:700;font-size:${f.ctaPx}px;padding:24px 40px;border-radius:14px;
  box-shadow:0 16px 40px rgba(0,57,255,.35)}
.cta svg{width:${f.ctaPx}px;height:${f.ctaPx}px}
</style></head><body>
<div class="deko-oben"></div><div class="band2"></div><div class="band"></div><div class="foto"></div><div class="deko"></div>
<div class="inhalt">
  <div class="eyebrow"><span class="dot"></span>${m.eyebrow}</div>
  <h1>${m.head}</h1>
  ${sub}${liste}${chips}
  <div class="fuss"><div class="cta">${m.cta}${ARROW_SVG}</div><div class="logo"><img src="${LOGO}" alt="Hofner Hebetechnik"></div></div>
</div>
</body></html>`;
}

/* ---------- Template: Facebook-Profilbild (1080 × 1080) ----------
   Nur das Original-Logo, mittig, mit viel Rand: Facebook schneidet rund
   zu – alles Wichtige liegt deutlich innerhalb des Kreises. */
function profilHtml(){
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1080px}
body{position:relative;overflow:hidden;background:radial-gradient(circle at 50% 50%,#fff 0 58%,#eef1f6 100%)}
.logo{position:absolute;left:50%;top:50%;width:740px;transform:translate(-50%,-50%)}
.logo img{display:block;width:100%;height:auto}
/* dezente Kante unten im Kreis – gleiches Blau/Grau wie Creatives */
.kante{position:absolute;left:50%;bottom:150px;width:300px;height:12px;transform:translateX(-50%) skewX(-14deg);
  background:linear-gradient(90deg,${CI.brand} 0 62%,${CI.grayLight} 62% 100%);border-radius:2px}
</style></head><body><div class="logo"><img src="${LOGO}" alt=""></div><div class="kante"></div></body></html>`;
}

/* ---------- Template: Facebook-Titelbild (1640 × 856) ----------
   Sicherheitszone 1092 × 616 mittig (x 274–1366, y 120–736): Logo und
   Claim liegen darin. Unten rechts bleibt frei (Button). */
function titelHtml(){
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1640px;height:856px}
body{font-family:Roboto,sans-serif;color:#fff;position:relative;overflow:hidden;
  background:url('${bild('bilder/team-palfinger-clark.jpg')}') 50% 38%/cover no-repeat}
.schleier{position:absolute;inset:0;background:
  linear-gradient(0deg,rgba(28,31,44,.95) 0%,rgba(28,31,44,.78) 30%,rgba(28,31,44,0) 58%),
  linear-gradient(90deg,rgba(28,31,44,.55) 0%,rgba(28,31,44,.15) 45%,rgba(28,31,44,0) 70%)}
.logo{position:absolute;left:300px;top:144px;background:#fff;border-radius:16px;padding:16px 22px;box-shadow:0 14px 40px rgba(0,0,0,.35)}
.logo img{display:block;height:66px;width:auto}
.claim{position:absolute;left:300px;bottom:146px;width:760px;padding-left:34px}
.claim::before{content:"";position:absolute;left:0;top:6px;bottom:6px;width:12px;background:${CI.brand};transform:skewX(-14deg)}
.claim h2{font-weight:900;font-size:54px;line-height:1.06;letter-spacing:-.02em;text-shadow:0 3px 22px rgba(0,0,0,.55)}
.claim h2 span{color:${CI.brandSoft}}
.claim p{margin-top:14px;font-weight:500;font-size:25px;letter-spacing:.02em;color:#dfe4ef;text-shadow:0 2px 14px rgba(0,0,0,.6)}
</style></head><body><div class="schleier"></div>
<div class="logo"><img src="${LOGO}" alt=""></div>
<div class="claim"><h2>Wir halten Krane und<br><span>Stapler am Laufen.</span></h2><p>Verkauf · Reparatur · Service – in Friedberg-Derching</p></div>
</body></html>`;
}

/* ---------- Rendern ---------- */
const JOBS = [];
for (const m of MOTIVE) for (const [fk, f] of Object.entries(FORMATE))
  JOBS.push({ name: `werkstattleiter-${m.key}-${fk}.png`, w: f.w, h: f.h, html: creativeHtml(m, fk, f), check: 'creative', f });
JOBS.push({ name: 'facebook-profilbild.png', w: 1080, h: 1080, html: profilHtml(),  check: 'profil' });
JOBS.push({ name: 'facebook-titelbild.png',  w: 1640, h: 856,  html: titelHtml(),   check: 'titel'  });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
if (CHECK) mkdirSync(CHECK_DIR, { recursive: true });
let fehler = 0;

for (const j of JOBS) {
  if (j.html.includes('undefined')) throw new Error(`"undefined" im Text von ${j.name} – Config prüfen.`);
  writeFileSync(TMP, j.html);
  await page.setViewportSize({ width: j.w, height: j.h });
  await page.goto('file://' + TMP);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => [...document.images].every(i => i.complete && i.naturalWidth > 0));
  await page.waitForTimeout(150);

  /* Layout-Prüfung: Text darf nicht über seinen Bereich hinauslaufen und
     nicht ins Foto ragen. */
  if (j.check === 'creative') {
    const r = await page.evaluate(() => {
      const box = document.querySelector('.inhalt').getBoundingClientRect();
      const kids = [...document.querySelectorAll('.inhalt > *')].map(e => e.getBoundingClientRect());
      const cta = document.querySelector('.fuss').getBoundingClientRect();
      const fussBreite = document.querySelector('.fuss').scrollWidth - document.querySelector('.fuss').clientWidth;
      const letztes = kids[kids.length - 2];
      return { fussBreite, overflow: document.querySelector('.inhalt').scrollHeight - document.querySelector('.inhalt').clientHeight,
               luecke: Math.round(cta.top - letztes.bottom), unten: Math.round(cta.bottom), boxUnten: Math.round(box.bottom) };
    });
    if (r.overflow > 0 || r.luecke < 24 || r.fussBreite > 0) { console.error(`✗ ${j.name}: Text zu lang (Überlauf ${r.overflow}px, Abstand zum CTA ${r.luecke}px)`); fehler++; }
  }

  await page.screenshot({ path: join(HERE, j.name) });
  console.log(`✓ ${j.name}  (${j.w}×${j.h})`);

  if (CHECK) {
    /* Kontroll-Vorschau mit Safe-Zones – wird NICHT ins Repo übernommen. */
    await page.evaluate(({ c, f, w, h }) => {
      const ov = document.createElement('div');
      ov.style.cssText = 'position:absolute;inset:0;z-index:99;pointer-events:none';
      const z = (css) => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;' + css; ov.appendChild(d); };
      if (c === 'creative' && h === 1920) { z('left:0;right:0;top:0;height:250px;background:rgba(255,0,0,.28)'); z('left:0;right:0;bottom:0;height:330px;background:rgba(255,0,0,.28)'); }
      if (c === 'profil') z('left:0;top:0;width:1080px;height:1080px;border-radius:50%;box-shadow:0 0 0 2000px rgba(255,0,0,.35)');
      if (c === 'titel') { z('left:274px;top:120px;width:1092px;height:616px;outline:4px dashed #ff0;'); z('right:0;bottom:0;width:420px;height:160px;background:rgba(255,0,0,.3)'); }
      document.body.appendChild(ov);
    }, { c: j.check, f: j.f, w: j.w, h: j.h });
    await page.screenshot({ path: join(CHECK_DIR, j.name) });
  }
}
await browser.close();
rmSync(TMP, { force: true });
if (fehler) { console.error(`\n${fehler} Datei(en) mit Layout-Fehler.`); process.exit(1); }
console.log(`\nFertig: ${JOBS.length} Dateien in creatives/`);
