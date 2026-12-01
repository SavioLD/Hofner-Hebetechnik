/* =====================================================================
   CREATIVE-GENERATOR · Absender FACHKRÄFTE KOMPASS
   ---------------------------------------------------------------------
   Gleiche Fotos und Stelleninfos wie die Hofner-Creatives, aber im
   Design von Fachkräfte Kompass (der-fachkraefte-kompass.com):
     - Nachtblau #0F1B2D, Blau #2B59C3, Hellblau #7FA2F0 (aus marke.css
       bzw. style.css der Website)
     - Plus Jakarta Sans (Schrift der Website), Headline 800
     - Original-Logo der Website (logo-fachkraefte-kompass.svg)
     - Gestaltungselemente der Website: Bahn-Kreise mit Punkt, Foto mit
       versetzter Hellblau-Kontur, Karte „Neuer Treffer“ mit grünem Punkt,
       weiße Info-Karte mit blauem Icon, Eyebrow-Pill, Haken-Fakten
   Kein Hofner-Logo – die Anzeige läuft im Namen von Fachkräfte Kompass.

     node creatives/fachkraeftekompass/build.mjs           alles rendern
     node creatives/fachkraeftekompass/build.mjs --check   + Safe-Zone-Vorschau
                                                           in .check/ (nicht im Repo)
   ===================================================================== */

import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { readFileSync, existsSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE  = dirname(fileURLToPath(import.meta.url));
const ROOT  = join(HERE, '..', '..');
const TMP   = join(HERE, '.render.html');
const CHECK = process.argv.includes('--check');
const CHECK_DIR = join(HERE, '.check');

/* ---------- Marke (Werte 1:1 von der Website) ---------- */
const FK = {
  nacht:       '#0F1B2D',
  nacht2:      '#18273F',
  blau:        '#2B59C3',
  blauDunkel:  '#23488F',
  hellblau:    '#7FA2F0',
  hellblauTxt: '#A9C0F6',
  blauHell:    '#C9D8FA',
  text2:       '#4A5568',
  gruen:       '#5BD69A',
  weiss:       '#FFFFFF'
};

const FONT = `@font-face{font-family:'Plus Jakarta Sans';font-weight:400 800;font-display:block;src:url(data:font/woff2;base64,${readFileSync(join(HERE, '..', 'fonts', 'plus-jakarta-sans-var.woff2')).toString('base64')}) format('woff2')}`;

/* Original-Logo, einfarbig (currentColor) – wie im Kopf der Website */
const LOGO_SVG = readFileSync(join(HERE, 'logo-fachkraefte-kompass.svg'), 'utf8').replace(/<!--.*?-->\s*/s, '').replace('<svg ', '<svg class="logo" ');

function bild(rel){
  if (!existsSync(join(ROOT, rel))) throw new Error(`Bild fehlt: ${rel}`);
  return '../../' + rel.split('/').map(encodeURIComponent).join('/');
}

/* ---------- Icons (Linien-Icons wie auf der Website) ---------- */
const ICON = {
  geschenk: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 11 5 12 8c1-3 2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
  zertifikat: '<circle cx="12" cy="8" r="6"/><path d="M15.48 12.89 17 22l-5-3-5 3 1.52-9.11"/>',
  team: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  haken: '<path d="M20 6 9 17l-5-5"/>',
  pfeil: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
};
const svg = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICON[name]}</svg>`;
const HAKEN_KREIS = `<svg class="hk" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/></svg>`;

/* ---------- Motive (Fotos + Infos wie bisher) ---------- */
const MOTIVE = [
  {
    key: 'stelle', theme: 'nacht',
    foto: 'bilder/team-palfinger-clark.jpg', pos: '50% 50%', posQuer: '55% 50%',
    match: ['Neuer Treffer', 'Werkstattleiter · Friedberg-Derching'],
    karte: { icon: 'geschenk', titel: 'Weihnachts- &amp; Urlaubsgeld', text: 'plus flexible Urlaubsregelung' },
    eyebrow: 'Familienbetrieb · Krane &amp; Stapler',
    head: 'Werkstattleiter <span class="mwd">(m/w/d)</span><br><span class="hl">mit eigenem Team.</span>',
    sub: 'Für Kfz-Mechatroniker, Kfz-Mechaniker und Landmaschinenmechaniker mit Elektrik-Erfahrung.',
    fakten: ['Zertifizierte Schulungen', 'Führungsposition'],
    cta: 'In 60 Sek. bewerben', notiz: 'Ohne Lebenslauf'
  },
  {
    key: 'check', theme: 'blau',
    foto: 'bilder/kran-fernbedienung-team.jpg', pos: '50% 22%', posQuer: '30% 30%', matchUntenQuer: true,
    match: ['Neuer Treffer', 'Werkstattleiter (m/w/d)'],
    eyebrow: 'Friedberg-Derching · Führungsposition',
    head: 'Du kannst mehr.<br><span class="hl">Zeig es als Werkstattleiter.</span>',
    liste: [
      'Ausbildung als Kfz-Mechatroniker, Kfz-Mechaniker oder Landmaschinenmechaniker',
      'Erfahrung mit Lkw, Bau- oder Landmaschinen – inklusive Kfz-Elektrik',
      'Lust, ein Service-Team zu führen und Gewerbekunden zu betreuen'
    ],
    cta: 'Jetzt bewerben', notiz: 'Ohne Lebenslauf'
  },
  {
    key: 'werkstatt', theme: 'nacht',
    foto: 'bilder/servicewagen-werkstatt.jpg', pos: '50% 50%', posQuer: '66% 50%',
    match: ['Neuer Treffer', 'Werkstattleiter · Friedberg-Derching'],
    karte: { icon: 'zertifikat', titel: 'Zertifizierte Schulungen', text: 'direkt bei den Lieferanten' },
    eyebrow: 'Werkstattleiter (m/w/d) gesucht',
    head: 'Kein Weiterkommen?<br><span class="hl">Hier führst du die Werkstatt.</span>',
    sub: 'Ladekrane, Abroll- und Absetzkipper: Du leitest das Service-Team – von der Fahrzeugannahme bis zur Endkontrolle.',
    fakten: ['Weihnachts- &amp; Urlaubsgeld', 'Flexible Urlaubsregelung'],
    cta: 'In 60 Sek. bewerben', notiz: 'Ohne Lebenslauf'
  }
];

/* ---------- Formate ----------
   9:16: oben 250 px / unten 330 px überdecken Stories/Reels – dort nur
   Fläche und Bahn-Kreise, kein Text. */
const FORMATE = {
  '4x5':  { w:1080, h:1350, padTop:58,  padBottom:62,  padX:64, logoH:40, headPx:74, subPx:29, faktPx:25, ctaPx:30, listePx:28, gap:30, karteTitel:24 },
  '9x16': { w:1080, h:1920, padTop:250, padBottom:330, padX:64, logoH:42, headPx:74, subPx:31, faktPx:26, ctaPx:32, listePx:30, gap:36, karteTitel:25 },
  /* Querformat 1,91 : 1 (Meta-Feed/Link-Anzeigen): Text links, Foto rechts */
  'quer': { w:1920, h:1005, quer:true, textBreite:800, padTop:64, padBottom:64, padX:72, logoH:40, headPx:68, subPx:29, faktPx:25, ctaPx:30, listePx:28, gap:30, karteTitel:24 }
};

/* ---------- Template ---------- */
function creativeHtml(m, fk, f){
  const blau = m.theme === 'blau';
  const T = blau
    ? { bg: FK.blau, hl: FK.nacht, sub: '#E4EBFB', eyebrowTxt: FK.weiss, eyebrowBg: 'rgba(15,27,45,.22)', eyebrowRand: 'rgba(255,255,255,.35)', punkt: FK.weiss,
        bahnen: 'rgba(255,255,255,.18)', bahnPunkt: FK.weiss, ctaBg: FK.weiss, ctaTxt: FK.blau, kontur: FK.weiss, faktIcon: FK.weiss }
    : { bg: FK.nacht, hl: FK.hellblau, sub: '#D3DBE8', eyebrowTxt: FK.hellblauTxt, eyebrowBg: 'rgba(127,162,240,.12)', eyebrowRand: 'rgba(127,162,240,.3)', punkt: FK.hellblau,
        bahnen: 'rgba(127,162,240,.22)', bahnPunkt: FK.hellblau, ctaBg: FK.hellblau, ctaTxt: FK.nacht, kontur: FK.hellblau, faktIcon: FK.hellblau };

  const karte  = m.karte ? `<div class="karte"><span class="k-icon">${svg(m.karte.icon)}</span><span class="k-text"><strong>${m.karte.titel}</strong><span>${m.karte.text}</span></span></div>` : '';
  const fakten = m.fakten ? `<div class="fakten">${m.fakten.map(x => `<span>${HAKEN_KREIS}${x}</span>`).join('')}</div>` : '';
  const liste  = m.liste ? `<ol class="liste">${m.liste.map((x, i) => `<li><span class="nr">${svg('haken')}</span><span>${x}</span></li>`).join('')}</ol>` : '';
  const sub    = m.sub ? `<p class="sub">${m.sub}</p>` : '';
  const FOTO = `<div class="foto-wrap"><div class="foto"></div><div class="match${f.quer && m.matchUntenQuer ? ' unten' : ''}"><span class="punkt"></span><span><small>${m.match[0]}</small>${m.match[1]}</span></div>${karte}</div>`;
  const TEXT = `<div class="text"><div class="eyebrow">${m.eyebrow}</div><h1>${m.head}</h1>${sub}${liste}${fakten}</div>`;
  const FUSS = `<div class="fuss"><div class="cta">${m.cta}${svg('pfeil')}</div><div class="notiz">${HAKEN_KREIS}${m.notiz}</div></div>`;

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONT}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px}
body{font-family:'Plus Jakarta Sans',sans-serif;color:${FK.weiss};background:${T.bg};position:relative;overflow:hidden}
/* Bahn-Kreise wie im Hero der Website */
/* Mittelpunkt der Bahnen liegt rechts oben hinter dem Foto – die Ringe laufen nicht durch die Headline */
.bahnen{position:absolute;width:${Math.round(f.w*1.3)}px;height:${Math.round(f.w*1.3)}px;right:-${Math.round(f.w*.55)}px;top:${f.padTop - Math.round(f.w*.38)}px;color:${T.bahnen};opacity:.7;z-index:0}
${f.quer ? `.bahnen{width:${Math.round(f.h*1.9)}px;height:${Math.round(f.h*1.9)}px;right:-${Math.round(f.h*.75)}px;top:-${Math.round(f.h*.62)}px}
.bahnen2{width:${Math.round(f.h*1.2)}px;height:${Math.round(f.h*1.2)}px;left:-${Math.round(f.h*.7)}px;bottom:-${Math.round(f.h*.8)}px}` : ''}
.bahnen .p{fill:${T.bahnPunkt}}
.bahnen2{position:absolute;width:${Math.round(f.w*1.1)}px;height:${Math.round(f.w*1.1)}px;left:-${Math.round(f.w*.72)}px;bottom:-${Math.round(f.w*.62)}px;color:${T.bahnen};z-index:0;opacity:.5}
.frame{position:absolute;inset:${f.padTop}px ${f.padX}px ${f.padBottom}px;display:flex;flex-direction:column;z-index:2}
.logo{height:${f.logoH}px;width:${Math.round(f.logoH*9674/990)}px;align-self:flex-start;color:${FK.weiss};display:block;flex:0 0 auto}

/* Foto mit versetzter Kontur + schwebenden Karten */
.foto-wrap{position:relative;margin-top:${f.gap}px;margin-right:22px;height:420px;flex:0 0 auto}
.foto-wrap::before{content:"";position:absolute;inset:22px -22px -22px 22px;border-radius:28px;border:3px solid ${T.kontur};opacity:.5}
.foto{position:absolute;inset:0;border-radius:28px;border:1px solid rgba(127,162,240,.35);overflow:hidden;
  background:url('${bild(m.foto)}') ${f.quer && m.posQuer ? m.posQuer : m.pos}/cover no-repeat;box-shadow:0 40px 80px -40px rgba(0,0,0,.8)}
.match.unten{top:auto;bottom:34px}
.match{position:absolute;z-index:3;right:-34px;top:28px;display:flex;gap:14px;align-items:center;background:${FK.nacht};color:${FK.weiss};
  border:1.5px solid rgba(127,162,240,.5);padding:15px 22px 15px 18px;border-radius:18px;font-weight:700;font-size:${Math.round(f.karteTitel*.92)}px;
  box-shadow:0 24px 50px -20px rgba(0,0,0,.7);line-height:1.25}
.match small{display:block;font-size:${Math.round(f.karteTitel*.62)}px;letter-spacing:.1em;text-transform:uppercase;color:${FK.hellblauTxt};font-weight:800}
.punkt{width:14px;height:14px;border-radius:50%;background:${FK.gruen};box-shadow:0 0 0 7px rgba(91,214,154,.2);flex:none}
.karte{position:absolute;z-index:3;left:-30px;bottom:30px;display:flex;gap:16px;align-items:center;background:#fff;color:${FK.nacht};
  padding:16px 24px 16px 16px;border-radius:18px;box-shadow:0 24px 50px -20px rgba(0,0,0,.6)}
.k-icon{flex:none;display:grid;place-items:center;width:58px;height:58px;border-radius:14px;background:${FK.blau};color:#fff}
.k-icon svg{width:29px;height:29px}
.k-text{display:flex;flex-direction:column;line-height:1.25}
.k-text strong{font-size:${f.karteTitel}px;font-weight:800}
.k-text span{font-size:${Math.round(f.karteTitel*.76)}px;color:${FK.text2};font-weight:500}

/* Text */
.text{margin-top:${f.gap + 22}px;display:flex;flex-direction:column;align-items:flex-start}
.eyebrow{display:inline-flex;align-items:center;gap:12px;font-weight:800;font-size:${Math.round(f.subPx*.66)}px;letter-spacing:.1em;text-transform:uppercase;
  color:${T.eyebrowTxt};background:${T.eyebrowBg};border:1.5px solid ${T.eyebrowRand};padding:10px 20px 10px 16px;border-radius:999px;margin-bottom:${Math.round(f.gap*.7)}px}
.eyebrow::before{content:"";width:10px;height:10px;border-radius:50%;background:${T.punkt}}
h1{font-weight:800;font-size:${f.headPx}px;line-height:1.03;letter-spacing:-.035em;color:${FK.weiss}}
h1 .hl{color:${T.hl}}
h1 .mwd{font-size:.52em;letter-spacing:-.01em;font-weight:700;vertical-align:.3em;white-space:nowrap;color:${blau ? FK.blauHell : FK.hellblauTxt}}
.sub{margin-top:${Math.round(f.gap*.62)}px;font-weight:500;font-size:${f.subPx}px;line-height:1.42;color:${T.sub};max-width:96%}
.fakten{display:flex;flex-wrap:wrap;gap:12px 30px;margin-top:${Math.round(f.gap*.75)}px;font-weight:600;font-size:${f.faktPx}px;color:${blau ? FK.weiss : '#C9D3E3'}}
.fakten span{display:inline-flex;align-items:center;gap:10px}
.hk{width:${f.faktPx+6}px;height:${f.faktPx+6}px;color:${T.faktIcon};flex:none}
.liste{list-style:none;margin-top:${Math.round(f.gap*.8)}px;display:grid;gap:4px;padding:10px 0;border-radius:20px;
  background:${blau ? 'rgba(15,27,45,.22)' : 'rgba(127,162,240,.08)'};border:1.5px solid ${blau ? 'rgba(255,255,255,.28)' : 'rgba(127,162,240,.22)'};width:100%}
.liste li{display:grid;grid-template-columns:${f.listePx+16}px minmax(0,1fr);gap:16px;align-items:center;padding:10px 22px;font-weight:600;font-size:${f.listePx}px;line-height:1.3}
.nr{display:grid;place-items:center;width:${f.listePx+16}px;height:${f.listePx+16}px;border-radius:50%;background:#fff;color:${FK.blau}}
.nr svg{width:${Math.round(f.listePx*.8)}px;height:${Math.round(f.listePx*.8)}px;stroke-width:3}

/* CTA */
.fuss{margin-top:auto;display:flex;align-items:center;gap:26px}
.cta{display:inline-flex;align-items:center;gap:16px;background:${T.ctaBg};color:${T.ctaTxt};font-weight:800;font-size:${f.ctaPx}px;letter-spacing:-.01em;
  padding:26px 38px;border-radius:18px;box-shadow:0 18px 40px -16px ${blau ? 'rgba(0,0,0,.45)' : 'rgba(127,162,240,.55)'}}
.cta svg{width:${f.ctaPx+2}px;height:${f.ctaPx+2}px;stroke-width:2.6}
.notiz{display:inline-flex;align-items:center;gap:10px;font-weight:600;font-size:${f.faktPx}px;color:${blau ? FK.weiss : '#C9D3E3'}}
/* Querformat */
.frame.quer{flex-direction:row;gap:64px;align-items:stretch}
.spalte{flex:0 0 ${f.textBreite || 0}px;display:flex;flex-direction:column;min-width:0}
.gruppe{margin:auto 0;display:flex;flex-direction:column}
.quer .text{margin-top:0}
.quer .fuss{margin-top:${f.gap + 18}px}
.quer .foto-wrap{flex:1 1 auto;height:auto;margin:0 22px 22px 0}
</style></head><body>
<svg class="bahnen" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="170"/><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g><circle class="p" cx="591" cy="209" r="10"/><circle cx="139" cy="470" r="6" fill="currentColor"/></svg>
<svg class="bahnen2" viewBox="0 0 800 800" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="400" cy="400" r="270"/><circle cx="400" cy="400" r="375"/></g></svg>
${f.quer
  ? `<div class="frame quer"><div class="spalte">${LOGO_SVG}<div class="gruppe">${TEXT}${FUSS}</div></div>${FOTO}</div>`
  : `<div class="frame">${LOGO_SVG}${FOTO}${TEXT}${FUSS}</div>`}
</body></html>`;
}

/* ---------- Rendern ---------- */
const JOBS = [];
for (const m of MOTIVE) for (const [fk, f] of Object.entries(FORMATE))
  JOBS.push({ name: `fachkraeftekompass-werkstattleiter-${m.key}-${fk}.png`, w: f.w, h: f.h, html: creativeHtml(m, fk, f), fk });

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
if (CHECK) mkdirSync(CHECK_DIR, { recursive: true });
let fehler = 0;

for (const j of JOBS) {
  if (j.html.includes('undefined')) throw new Error(`"undefined" im Text von ${j.name}`);
  writeFileSync(TMP, j.html);
  await page.setViewportSize({ width: j.w, height: j.h });
  await page.goto('file://' + TMP);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);

  /* Foto füllt den freien Platz: wenig Text = großes Foto (nur Hochformate). */
  if (!FORMATE[j.fk].quer) await page.evaluate(({ ziel, min, max }) => {
    const wrap = document.querySelector('.foto-wrap'), fb = document.querySelector('.frame').getBoundingClientRect();
    const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
    const frei = (fu.top - t.bottom) + Math.min(0, fb.bottom - fu.bottom);
    wrap.style.height = Math.max(min, Math.min(max, wrap.getBoundingClientRect().height + frei - ziel)) + 'px';
  }, j.fk === '9x16' ? { ziel: 56, min: 380, max: 780 } : { ziel: 48, min: 300, max: 620 });

  const r = await page.evaluate(() => {
    const quer = !!document.querySelector('.frame.quer');
    const fb = document.querySelector(quer ? '.spalte' : '.frame').getBoundingClientRect();
    const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
    const breit = [...document.querySelectorAll('.text *, .fuss *')].filter(e => !e.closest('svg')).some(e => e.getBoundingClientRect().right > fb.right + 1);
    if (quer) { const logo = document.querySelector('.logo').getBoundingClientRect();
      return { ueberlauf: Math.round(fu.bottom - fb.bottom), luecke: Math.round(t.top - logo.bottom), breit,
               karten: [...document.querySelectorAll('.match, .karte')].some(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth || b.bottom > innerHeight; }),
               font: document.fonts.check('800 20px "Plus Jakarta Sans"'), foto: Math.round(document.querySelector('.foto-wrap').getBoundingClientRect().width) + '×' + Math.round(document.querySelector('.foto-wrap').getBoundingClientRect().height) }; }
    const karten = [...document.querySelectorAll('.match, .karte')].some(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth; });
    return { ueberlauf: Math.round(fu.bottom - fb.bottom), luecke: Math.round(fu.top - t.bottom), breit, karten,
             font: document.fonts.check('800 20px "Plus Jakarta Sans"'), foto: Math.round(document.querySelector('.foto-wrap').getBoundingClientRect().height) };
  });
  if (r.ueberlauf > 0 || r.luecke < 30 || r.breit || r.karten || !r.font) {
    console.error(`✗ ${j.name}: Überlauf ${r.ueberlauf}px · Abstand Text→CTA ${r.luecke}px · zu breit ${r.breit} · Karte ragt raus ${r.karten} · Schrift ok ${r.font}`); fehler++;
  }

  await page.screenshot({ path: join(HERE, j.name) });
  console.log(`✓ ${j.name}  (${j.w}×${j.h})  Foto ${r.foto} px`);

  if (CHECK && j.fk === '9x16') {
    await page.evaluate(() => {
      const z = css => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;right:0;z-index:99;background:rgba(255,0,0,.28);' + css; document.body.appendChild(d); };
      z('top:0;height:250px'); z('bottom:0;height:330px');
    });
    await page.screenshot({ path: join(CHECK_DIR, j.name) });
  }
}
await browser.close();
rmSync(TMP, { force: true });
if (fehler) { console.error(`\n${fehler} Datei(en) mit Layout-Fehler.`); process.exit(1); }
console.log(`\nFertig: ${JOBS.length} Creatives in creatives/fachkraeftekompass/`);
