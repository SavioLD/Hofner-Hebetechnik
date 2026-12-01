/* =====================================================================
   CREATIVE-GENERATOR · Absender FACHKRÄFTEKOMPASS
   ---------------------------------------------------------------------
   Gleiche Fotos und Stelleninfos wie die Hofner-Creatives, aber im
   Design des Absenders Fachkräftekompass: Signalgelb + Tiefschwarz
   (Farbwelt von Ländle Digital / Ländle Kompass), Archivo Black,
   DM Sans, Caveat (Handschrift), harte "Pop"-Schatten, Sticker und
   Kran-Warnstreifen. Kein Hofner-Logo – die Anzeige läuft im Namen
   von Fachkräftekompass.

     node creatives/fachkraeftekompass/build.mjs           alles rendern
     node creatives/fachkraeftekompass/build.mjs --check   + Safe-Zone-Vorschau
                                                           in .check/ (nicht im Repo)

   LOGO: Solange kein offizielles Fachkräftekompass-Logo vorliegt, wird
   die Wortmarke unten (WORTMARKE) als HTML gesetzt. Liegt ein Logo als
   Datei vor, einfach LOGO_DATEI setzen – dann wird es überall verwendet.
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

/* Offizielles Logo (optional), z. B. 'creatives/fachkraeftekompass/logo-hell.png'.
   Eine Variante für helle, eine für dunkle Flächen. */
const LOGO_DATEI = { hell: null, dunkel: null };

/* ---------- Farben ---------- */
const FK = {
  gelb:     '#FFC91F',   // Ländle Kompass "brand"
  gelbHell: '#FFDE59',   // Ländle Digital "yellow"
  gelbTief: '#E0A800',
  ink:      '#111111',
  inkSoft:  '#2B2B2B',
  papier:   '#F6F2E7',
  weiss:    '#FFFFFF'
};

/* ---------- Schriften lokal einbetten ---------- */
const b64 = f => readFileSync(join(HERE, '..', 'fonts', f)).toString('base64');
const FONTS = [
  `@font-face{font-family:'Archivo Black';font-weight:400;font-display:block;src:url(data:font/woff2;base64,${b64('archivo-black-latin.woff2')}) format('woff2')}`,
  `@font-face{font-family:'DM Sans';font-weight:100 1000;font-display:block;src:url(data:font/woff2;base64,${b64('dm-sans-latin.woff2')}) format('woff2')}`,
  `@font-face{font-family:'Caveat';font-weight:400 700;font-display:block;src:url(data:font/woff2;base64,${b64('caveat-latin.woff2')}) format('woff2')}`
].join('\n');

function bild(rel){
  if (!existsSync(join(ROOT, rel))) throw new Error(`Bild fehlt: ${rel}`);
  return '../../' + rel.split('/').map(encodeURIComponent).join('/');
}

/* ---------- Bausteine ---------- */
const KOMPASS_SVG = (ring) => `<svg class="kompass" viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="29" fill="${FK.ink}" stroke="${ring}" stroke-width="4"/>
  <g stroke="${FK.weiss}" stroke-width="2.4" stroke-linecap="round" opacity=".55"><path d="M32 7v5M32 52v5M7 32h5M52 32h5"/></g>
  <path d="M32 13 39 32H25z" fill="${FK.gelb}"/><path d="M32 51 25 32h14z" fill="${FK.weiss}"/>
  <circle cx="32" cy="32" r="3.4" fill="${FK.ink}" stroke="${FK.weiss}" stroke-width="1.6"/></svg>`;

function WORTMARKE(theme){
  const t = theme === 'dunkel' ? 'dunkel' : 'hell';
  if (LOGO_DATEI[t]) return `<img class="logo-datei" src="${bild(LOGO_DATEI[t])}" alt="Fachkräftekompass">`;
  return `<div class="marke">${KOMPASS_SVG(t === 'dunkel' ? FK.gelb : FK.ink)}<span class="mk-a">Fachkräfte</span><span class="mk-b">kompass</span></div>`;
}
const PIN_SVG   = `<svg viewBox="0 0 24 24" fill="${FK.gelb}" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.6A2.6 2.6 0 1 1 12 6.4a2.6 2.6 0 0 1 0 5.2z"/></svg>`;
const HAKEN_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="${FK.ink}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;
const PFEIL_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
/* handgezeichneter Pfeil (zeigt nach links unten auf den CTA) */
const HAND_PFEIL = (farbe) => `<svg class="handpfeil" viewBox="0 0 64 56" fill="none" stroke="${farbe}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><path d="M60 10C47 34 30 43 9 41"/><path d="M19 31 7 41l12 10"/></svg>`;
/* großer Kompass als Wasserzeichen */
const ROSE_SVG = (farbe) => `<svg class="rose" viewBox="0 0 200 200" fill="none" stroke="${farbe}"><circle cx="100" cy="100" r="96" stroke-width="3"/><circle cx="100" cy="100" r="72" stroke-width="2"/>
  <g stroke-width="3"><path d="M100 4v22M100 174v22M4 100h22M174 100h22"/></g><g stroke-width="1.6"><path d="M32 32l14 14M168 32l-14 14M32 168l14-14M168 168l-14-14"/></g>
  <path d="M100 30 116 100H84z" fill="${farbe}" stroke="none"/><path d="M100 170 84 100h32z" stroke-width="3"/></svg>`;

/* ---------- Motive (Fotos + Infos wie bisher) ---------- */
const MOTIVE = [
  {
    key: 'stelle', theme: 'hell',
    foto: 'bilder/team-palfinger-clark.jpg', pos: { '4x5': '50% 45%', '9x16': '50% 45%' },
    sticker: 'Weihnachts-<br>&amp; Urlaubs-<br>geld', stickerScale: .09,
    kicker: 'Familienbetrieb · Krane &amp; Stapler',
    head: 'Werkstattleiter<br><span class="marker">(m/w/d) gesucht</span>',
    headScale: .86,
    sub: 'Für Kfz-Mechatroniker, Kfz-Mechaniker &amp; Landmaschinenmechaniker mit Elektrik-Erfahrung, die ein Service-Team führen wollen.',
    chips: ['Flexible Urlaubsregelung', 'Zertifizierte Schulungen'],
    cta: 'In 60 Sek. bewerben', notiz: 'ohne Lebenslauf!'
  },
  {
    key: 'check', theme: 'dunkel',
    foto: 'bilder/kran-fernbedienung-team.jpg', pos: { '4x5': '50% 25%', '9x16': '38% 20%' },
    sticker: 'Führungs-<br>position', stickerScale: .112,
    kicker: 'Werkstattleiter (m/w/d) gesucht',
    head: 'Du kannst mehr<br>als <span class="marker">schrauben?</span>',
    headScale: .9,
    liste: [
      'Ausbildung als Kfz-Mechatroniker, Kfz-Mechaniker oder Landmaschinenmechaniker',
      'Erfahrung mit Lkw, Bau- oder Landmaschinen – inklusive Kfz-Elektrik',
      'Lust, ein Service-Team zu führen und Gewerbekunden zu betreuen'
    ],
    cta: 'Jetzt bewerben', notiz: 'Passt? Dann los!'
  },
  {
    key: 'werkstatt', theme: 'hell',
    foto: 'bilder/servicewagen-werkstatt.jpg', pos: { '4x5': '50% 45%', '9x16': '48% 50%' },
    sticker: 'Familien-<br>betrieb', stickerScale: .118,
    frage: 'Immer nur ausführen statt entscheiden?',
    head: 'Werde<br><span class="zeile"><span class="marker">Werkstattleiter</span><span class="mwd"> (m/w/d)</span></span>',
    headScale: .76,
    sub: 'Ladekrane, Abroll- &amp; Absetzkipper: Du führst das Service-Team – von der Fahrzeugannahme bis zur Endkontrolle.',
    chips: ['Weihnachts- &amp; Urlaubsgeld', 'Flexible Urlaubsregelung', 'Zertifizierte Schulungen'],
    cta: 'In 60 Sek. bewerben', notiz: 'ohne Lebenslauf!'
  }
];

/* ---------- Formate ----------
   9:16: oben 250 px / unten 330 px überdecken Stories/Reels – dort nur Deko. */
const FORMATE = {
  '4x5':  { w:1080, h:1350, padTop:56,  padBottom:84,  padX:64, foto:372, headPx:88,  subPx:29, chipPx:24, ctaPx:29, listePx:28, gap:28, sticker:212 },
  '9x16': { w:1080, h:1920, padTop:250, padBottom:330, padX:70, foto:500, headPx:92,  subPx:31, chipPx:25, ctaPx:31, listePx:30, gap:32, sticker:232 }
};

/* ---------- Template ---------- */
function creativeHtml(m, fk, f){
  const dunkel = m.theme === 'dunkel';
  const bg     = dunkel ? FK.ink : FK.gelb;
  const text   = dunkel ? FK.weiss : FK.ink;
  const markerBg = dunkel ? FK.gelb : FK.ink, markerFg = dunkel ? FK.ink : FK.gelb;
  const headPx = Math.round(f.headPx * m.headScale);

  const chips = m.chips ? `<div class="chips">${m.chips.map(c => `<span class="chip">${c}</span>`).join('')}</div>` : '';
  const liste = m.liste ? `<ul class="liste">${m.liste.map(l => `<li><span class="haken">${HAKEN_SVG}</span><span>${l}</span></li>`).join('')}</ul>` : '';
  const sub   = m.sub ? `<p class="sub">${m.sub}</p>` : '';
  const kicker= m.kicker ? `<div class="kicker">${m.kicker}</div>` : '';
  const frage = m.frage ? `<div class="frage">${m.frage}</div>` : '';

  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${f.w}px;height:${f.h}px}
body{font-family:'DM Sans',sans-serif;color:${text};background:${bg};position:relative;overflow:hidden}
/* Wasserzeichen-Kompass + Kran-Warnstreifen */
.rose{position:absolute;width:${Math.round(f.w*.95)}px;height:${Math.round(f.w*.95)}px;right:-${Math.round(f.w*.32)}px;bottom:${Math.round(f.h*.04)}px;opacity:${dunkel ? .07 : .09};z-index:0}
.warn{position:absolute;left:0;right:0;height:${fk === '9x16' ? 34 : 26}px;z-index:1;
  background:repeating-linear-gradient(-45deg,${FK.ink} 0 24px,${FK.gelb} 24px 48px)}
.warn.unten{bottom:0}.warn.oben{top:0;display:${fk === '9x16' ? 'block' : 'none'}}
${dunkel ? `.warn{box-shadow:0 0 0 0 transparent}` : ''}
.frame{position:absolute;inset:${f.padTop}px ${f.padX}px ${f.padBottom}px;display:flex;flex-direction:column;z-index:2}

/* Kopfzeile: Absender + Ort */
.kopf{display:flex;align-items:center;justify-content:space-between;gap:20px}
.marke{display:flex;align-items:center;gap:12px}
.kompass{width:58px;height:58px;flex:0 0 auto}
.mk-a{font-family:'Archivo Black';font-size:34px;letter-spacing:-.01em;color:${text};text-transform:uppercase}
.mk-b{font-family:'Archivo Black';font-size:34px;letter-spacing:-.01em;text-transform:uppercase;
  background:${markerBg};color:${markerFg};padding:2px 12px 3px;border-radius:8px;margin-left:-4px}
.logo-datei{height:62px;width:auto}
.ort{display:inline-flex;align-items:center;gap:8px;background:${FK.ink};color:${FK.weiss};
  font-weight:800;font-size:22px;padding:11px 18px 11px 14px;border-radius:999px;${dunkel ? `border:2px solid ${FK.gelb};` : ''}}
.ort svg{width:24px;height:24px}

/* Foto-Karte mit Pop-Schatten + Sticker */
.foto-wrap{position:relative;margin-top:${f.gap}px;height:${f.foto}px;flex:0 0 auto}
.foto{position:absolute;inset:0;border:6px solid ${dunkel ? FK.gelb : FK.ink};border-radius:24px;overflow:hidden;
  background:url('${bild(m.foto)}') ${m.pos[fk]}/cover no-repeat;transform:rotate(-1.2deg);
  box-shadow:0 14px 0 ${dunkel ? FK.gelbTief : FK.ink}}
.sticker{position:absolute;right:-20px;top:-34px;width:${f.sticker}px;height:${f.sticker}px;border-radius:50%;
  display:grid;place-items:center;text-align:center;transform:rotate(11deg);
  background:${dunkel ? FK.gelb : FK.ink};color:${dunkel ? FK.ink : FK.gelb};
  border:7px solid ${FK.weiss};box-shadow:0 10px 0 rgba(0,0,0,.28);
  font-family:'Archivo Black';font-size:${Math.round(f.sticker*m.stickerScale)}px;line-height:1.04;text-transform:uppercase;letter-spacing:-.015em;padding:0 14px}

/* Text */
.text{margin-top:${f.gap + 8}px;display:flex;flex-direction:column}
.kicker{font-weight:800;font-size:${Math.round(f.subPx*.8)}px;letter-spacing:.12em;text-transform:uppercase;margin-bottom:14px;
  color:${dunkel ? FK.gelb : FK.ink}}
.frage{align-self:flex-start;position:relative;background:${FK.ink};color:${FK.weiss};font-family:'Archivo Black';
  font-size:${Math.round(f.subPx*1.12)}px;line-height:1.1;padding:16px 24px 18px;border-radius:16px;margin-bottom:24px;transform:rotate(-1.2deg)}
.frage::after{content:"";position:absolute;left:44px;bottom:-18px;border:18px solid transparent;border-top-color:${FK.ink};border-bottom:0}
h1{font-family:'Archivo Black';font-weight:400;font-size:${headPx}px;line-height:1.0;letter-spacing:-.02em;text-transform:uppercase;color:${text}}
.marker{display:inline-block;background:${markerBg};color:${markerFg};padding:.02em .16em .06em;margin-top:.1em;border-radius:.1em;transform:rotate(-1deg)}
.mwd{font-size:.46em;letter-spacing:0;vertical-align:.3em;white-space:nowrap}
.zeile{white-space:nowrap}
.sub{margin-top:${Math.round(f.gap*.8)}px;font-weight:500;font-size:${f.subPx}px;line-height:1.38;color:${dunkel ? '#E8E8E8' : FK.inkSoft};max-width:96%}
.chips{display:flex;flex-wrap:wrap;gap:14px;margin-top:${Math.round(f.gap*.8)}px}
.chip{font-weight:800;font-size:${f.chipPx}px;padding:10px 20px;border-radius:999px;background:${FK.weiss};color:${FK.ink};
  border:3px solid ${FK.ink};box-shadow:0 5px 0 ${dunkel ? FK.gelb : FK.ink}}
.liste{list-style:none;margin-top:${Math.round(f.gap*.85)}px;display:grid;gap:${Math.round(f.listePx*.6)}px}
.liste li{display:flex;align-items:flex-start;gap:16px;font-weight:600;font-size:${f.listePx}px;line-height:1.28}
.haken{flex:0 0 ${f.listePx+12}px;height:${f.listePx+12}px;border-radius:8px;background:${FK.gelb};display:grid;place-items:center;margin-top:-1px}
.haken svg{width:${Math.round(f.listePx*.74)}px;height:${Math.round(f.listePx*.74)}px}

/* CTA + Handschrift-Notiz */
.fuss{margin-top:auto;display:flex;align-items:center;gap:76px;padding-bottom:12px}
.cta{display:inline-flex;align-items:center;gap:16px;font-family:'Archivo Black';text-transform:uppercase;font-size:${f.ctaPx}px;letter-spacing:-.005em;
  padding:24px 34px 25px;border-radius:18px;
  ${dunkel ? `background:${FK.gelb};color:${FK.ink};box-shadow:0 10px 0 ${FK.gelbTief}`
           : `background:${FK.weiss};color:${FK.ink};border:5px solid ${FK.ink};box-shadow:0 10px 0 ${FK.ink}`}}
.cta .pfeil{width:${f.ctaPx+18}px;height:${f.ctaPx+18}px;border-radius:50%;display:grid;place-items:center;
  background:${dunkel ? FK.ink : FK.gelb};color:${dunkel ? FK.gelb : FK.ink};${dunkel ? '' : `border:3px solid ${FK.ink};`}}
.cta .pfeil svg{width:${Math.round(f.ctaPx*.8)}px;height:${Math.round(f.ctaPx*.8)}px}
.notiz{position:relative;font-family:'Caveat';font-weight:700;font-size:${Math.round(f.ctaPx*1.45)}px;line-height:1;color:${dunkel ? FK.gelb : FK.ink};
  transform:rotate(-6deg);white-space:nowrap}
.handpfeil{position:absolute;left:-74px;top:4px;width:68px;height:60px}
</style></head><body>
${ROSE_SVG(dunkel ? FK.weiss : FK.ink)}
<div class="warn oben"></div><div class="warn unten"></div>
<div class="frame">
  <div class="kopf">${WORTMARKE(m.theme)}<span class="ort">${PIN_SVG}Friedberg-Derching</span></div>
  <div class="foto-wrap"><div class="foto"></div><div class="sticker">${m.sticker}</div></div>
  <div class="text">${kicker}${frage}<h1>${m.head}</h1>${sub}${liste}${chips}</div>
  <div class="fuss"><div class="cta">${m.cta}<span class="pfeil">${PFEIL_SVG}</span></div>
    <div class="notiz">${HAND_PFEIL(dunkel ? FK.gelb : FK.ink)}${m.notiz}</div></div>
</div>
</body></html>`;
}

/* ---------- Logo-Platzhalter als Datei (für Profilbild o. Ä.) ---------- */
function logoHtml(theme){
  const dunkel = theme === 'dunkel';
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
${FONTS}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:240px;background:transparent}
body{display:flex;align-items:center;justify-content:center}
.marke{display:flex;align-items:center;gap:12px;transform:scale(1.95)}
.kompass{width:58px;height:58px}
.mk-a{font-family:'Archivo Black';font-size:34px;letter-spacing:-.01em;text-transform:uppercase;color:${dunkel ? FK.weiss : FK.ink}}
.mk-b{font-family:'Archivo Black';font-size:34px;letter-spacing:-.01em;text-transform:uppercase;background:${dunkel ? FK.gelb : FK.ink};color:${dunkel ? FK.ink : FK.gelb};padding:2px 12px 3px;border-radius:8px;margin-left:-4px}
</style></head><body><div class="marke">${KOMPASS_SVG(dunkel ? FK.gelb : FK.ink)}<span class="mk-a">Fachkräfte</span><span class="mk-b">kompass</span></div></body></html>`;
}

/* ---------- Rendern ---------- */
const JOBS = [];
for (const m of MOTIVE) for (const [fk, f] of Object.entries(FORMATE))
  JOBS.push({ name: `fachkraeftekompass-werkstattleiter-${m.key}-${fk}.png`, w: f.w, h: f.h, html: creativeHtml(m, fk, f), creative: true, fk });
JOBS.push({ name: 'fachkraeftekompass-wortmarke-hell.png',   w: 1200, h: 240, html: logoHtml('hell'),   transparent: true });
JOBS.push({ name: 'fachkraeftekompass-wortmarke-dunkel.png', w: 1200, h: 240, html: logoHtml('dunkel'), transparent: true });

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

  if (j.creative) {
    /* Foto füllt den freien Platz: wenig Text = großes Foto. Ziel: 44 px
       Luft zwischen Text und CTA. */
    await page.evaluate(({ ziel, min, max }) => {
      const wrap = document.querySelector('.foto-wrap'), fb = document.querySelector('.frame').getBoundingClientRect();
      const t = document.querySelector('.text').getBoundingClientRect(), fu = document.querySelector('.fuss').getBoundingClientRect();
      const frei = (fu.top - t.bottom) + Math.min(0, fb.bottom - fu.bottom);
      wrap.style.height = Math.max(min, Math.min(max, wrap.getBoundingClientRect().height + frei - ziel)) + 'px';
    }, j.fk === '9x16' ? { ziel: 50, min: 380, max: 760 } : { ziel: 44, min: 300, max: 540 });
    const r = await page.evaluate(() => {
      const fr = document.querySelector('.frame'), fb = fr.getBoundingClientRect();
      const text = document.querySelector('.text').getBoundingClientRect();
      const fuss = document.querySelector('.fuss').getBoundingClientRect();
      const pfeil = document.querySelector('.handpfeil').getBoundingClientRect();
      const breit = [...document.querySelectorAll('.frame *')].filter(e => !e.closest('svg') && !e.classList.contains('sticker') && !e.closest('.foto-wrap'))
        .some(e => e.getBoundingClientRect().right > fb.right + 1);
      const fonts = ['Archivo Black','DM Sans','Caveat'].every(f => document.fonts.check(`20px "${f}"`));
      return { ueberlauf: Math.round(Math.max(fuss.bottom, pfeil.bottom - 10) - fb.bottom), luecke: Math.round(fuss.top - text.bottom), breit, fonts,
               foto: Math.round(document.querySelector('.foto-wrap').getBoundingClientRect().height) };
    });
    if (r.ueberlauf > 0 || r.luecke < 26 || r.breit || !r.fonts) {
      console.error(`✗ ${j.name}: Überlauf ${r.ueberlauf}px · Abstand Text→CTA ${r.luecke}px · zu breit ${r.breit} · Schriften ok ${r.fonts}`); fehler++;
    }
  }

  await page.screenshot({ path: join(HERE, j.name), omitBackground: !!j.transparent });
  console.log(`✓ ${j.name}  (${j.w}×${j.h})${j.creative ? '  Foto ' + (await page.evaluate(() => Math.round(document.querySelector('.foto-wrap').getBoundingClientRect().height))) + ' px' : ''}`);

  if (CHECK && j.creative && j.fk === '9x16') {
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
console.log(`\nFertig: ${JOBS.length} Dateien in creatives/fachkraeftekompass/`);
