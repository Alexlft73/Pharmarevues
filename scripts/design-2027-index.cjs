#!/usr/bin/env node
/* DESIGN-2027-INDEX — applique le design 2027 Éditorial + nav commune à index.html.
   Exécuté par .github/workflows/design-2027.yml (le fichier de 3,3 Mo est inaccessible
   aux sessions Vibe : cette Action est le seul agent avec un accès complet).
   Sécurités :
   - capture les longueurs des tableaux (REVUES/RECO/PEDI/ALGOS/MONTHS) AVANT et les
     re-vérifie APRÈS (elles doivent être identiques) ;
   - pv-check 0 erreur obligatoire ;
   - scripts byte-identiques obligatoires ;
   - en cas d'échec : écrit design-2027-STATUS.md et n'écrit PAS index.html (exit 1). */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const IDX = path.join(ROOT, 'index.html');
const TH = path.join(ROOT, 'theses.html');

const status = [];
const L = (m) => { status.push(m); console.log(m); };
const die = (m) => { L('❌ ' + m); fs.writeFileSync(path.join(ROOT, 'design-2027-STATUS.md'), '# Design 2027 index — ÉCHEC\n\n' + status.map(s => '- ' + s).join('\n') + '\n'); process.exit(1); };

/* ---------- 0. état AVANT ---------- */
let html = fs.readFileSync(IDX, 'utf8');
const th = fs.readFileSync(TH, 'utf8');
const scriptsAvant = [...html.matchAll(/<script[\s\S]*?<\/script>/g)].map(m => m[0]);
if (scriptsAvant.length !== 2) die('index.html : ' + scriptsAvant.length + ' blocs script (2 attendus)');
function counts(h) {
  const out = {};
  for (const name of ['REVUES', 'RECO', 'PEDI', 'ALGOS', 'MONTHS']) {
    const m = h.match(new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\n]);'));
    if (!m) { out[name] = null; continue; }
    try { out[name] = vm.runInNewContext('(' + m[1] + ')').length; } catch (e) { out[name] = 'ERR:' + e.message; }
  }
  return out;
}
const avant = counts(html);
L('AVANT : ' + JSON.stringify(avant) + ' | taille ' + html.length);

if ((html.includes('--bleu:#714B67') || (html.includes('--accent:#714B67') && html.includes('--bg:#FBFAFB'))) && html.includes('id="pvnav"')) {
  L('✅ index.html déjà en design 2027 + nav — rien à faire.');
  fs.writeFileSync(path.join(ROOT, 'design-2027-STATUS.md'), '# Design 2027 index — DÉJÀ DÉPLOYÉ\n\n' + status.map(s => '- ' + s).join('\n') + '\n');
  process.exit(0);
}

/* ---------- 1. recette nav extraite de theses.html (référence live) ---------- */
const navStart = th.indexOf('/* ==== SIDEBAR 2027');
const railStart = th.indexOf('/*PV-RAIL-v1*/');
const mobStart = th.indexOf('/*PV-MOBILE-v1*/');
if (navStart < 0 || railStart < 0 || mobStart < 0) die('theses.html : blocs nav/rail/mobile introuvables');
const mobEnd = th.indexOf('</style>', mobStart);
if (mobEnd < 0) die('theses.html : fin du bloc style introuvable');
const NAVCSS = th.slice(navStart, railStart);
const RAILCSS = th.slice(railStart, mobStart);
const MOBCSS = th.slice(mobStart, mobEnd);
const pvtop = th.match(/<div id="pvtop">[\s\S]*?<\/nav><\/div>/);
const pvnav = th.match(/<nav id="pvnav">[\s\S]*?<\/nav>/);
const rail = th.match(/<nav class="pv-rail"[\s\S]*?<\/nav>/);
if (!pvtop || !pvnav || !rail) die('theses.html : HTML nav/rail introuvable');
const railIndex = rail[0].replace('class="on" aria-current="page" ', '').replace(' class="on"', '').replace('href="index.html" title="Accueil"', 'href="#" title="Accueil (page courante)"');
const NAVHTML = railIndex + '\n' + pvtop[0] + '\n' + pvnav[0];

/* ---------- 2. design kit famille A (le kit écrit index-2027-editorial.html) ---------- */
let out = html;
const found = [], miss = [];
function repR(re, nw, tag) { const m = out.match(re); if (m && m.length === 1) { out = out.replace(re, nw); found.push(tag); } else miss.push(tag + ' (' + (m ? m.length : 0) + ' match)'); }
function rep(o, nw, tag) { if (out.includes(o) && out.split(o).length === 2) { out = out.replace(o, nw); found.push(tag); } else miss.push(tag); }
const SERIF = "'Playfair Display','Freight Display Pro','Lora',Georgia,'Times New Roman',serif";
const SANS = "'Inter','Inter var',-apple-system,'Segoe UI Variable','Segoe UI',Roboto,system-ui,sans-serif";
const AURORE_LIGHT = 'radial-gradient(56rem 32rem at 50% -12%,rgba(113,75,103,.05),transparent 65%),linear-gradient(180deg,#FDFCFD 0%,#F9F7F9 100%)';
const AURORE_DARK = 'radial-gradient(56rem 32rem at 50% -12%,rgba(185,154,174,.07),transparent 65%),linear-gradient(180deg,#1C141B 0%,#181017 100%)';
/* ---------- FAMILLE B (index réel : --bg/--card/--ink/--muted/--line/--accent) ---------- */
repR(/:root\{\s*--bg:#f4f6f9; --card:#ffffff; --ink:#16213a; --muted:#5b6478; --line:#e3e8f0;\s*--accent:#[0-9a-f]{6}; --accent2:#[0-9a-f]{6};\s*--n1:#[0-9a-f]{6}; --n2:#[0-9a-f]{6}; --n3:#[0-9a-f]{6}; --n4:#[0-9a-f]{6}; --n5:#[0-9a-f]{6};\s*--compl:#[0-9a-f]{6}; --med:#[0-9a-f]{6}; --vac:#[0-9a-f]{6}; --ale:#[0-9a-f]{6};\s*--off:#[0-9a-f]{6}; --eco:#[0-9a-f]{6}; --ali:#[0-9a-f]{6};\s*\}/,
  ':root{\\n    --bg:#FBFAFB; --card:#ffffff; --ink:#1F1B20; --muted:#837B86; --line:#E9E5E9;\\n    --accent:#714B67; --accent2:#5C3B53;\\n    --n1:#2F7D5B; --n2:#46698A; --n3:#9A6A2F; --n4:#8B7BA8; --n5:#837B86;\\n    --compl:#A87F1F; --med:#714B67; --vac:#0A9491; --ale:#A94A5C;\\n    --off:#544C56; --eco:#96547E; --ali:#4A7D62;\\n    --serif:' + SERIF + '; --sans:' + SANS + ';\\n  }', 'tokens clair (famille B)');
if (!found.includes('tokens clair (famille B)')) {
  /* variante : tokens clair famille A (au cas où) */
  repR(/:root\{--bleu:#0e7490;--teal:#0f766e;--encre:#0f172a;--gris:#64748b;--fond:#f1f5f9;--carte:#ffffff;[^}]*\}/,
    ':root{--bleu:#714B67;--teal:#0A9491;--encre:#1F1B20;--gris:#837B86;--fond:#FBFAFB;--carte:#ffffff;--vert:#2F7D5B;--ambre:#9A6A2F;--rouge:#A94A5C;--bord:#E9E5E9;--corps:#544C56;--bord-2:#D8D2D8;--serif:' + SERIF + ';--sans:' + SANS + '}', 'tokens clair (famille A)');
}
repR(/html\.dark\{\s*--bg:#0a1120; --card:#101a30; --ink:#e7eefb; --muted:#95a5c2; --line:#22334f;\s*--accent:#[0-9a-f]{6}; --accent2:#[0-9a-f]{6};\s*--n1:#[0-9a-f]{6}; --n2:#[0-9a-f]{6}; --n3:#[0-9a-f]{6}; --n4:#[0-9a-f]{6}; --n5:#[0-9a-f]{6};\s*--compl:#[0-9a-f]{6}; --med:#[0-9a-f]{6}; --vac:#[0-9a-f]{6}; --ale:#[0-9a-f]{6};\s*--off:#[0-9a-f]{6}; --eco:#[0-9a-f]{6}; --ali:#[0-9a-f]{6};\s*\}/,
  'html.dark{\\n  --bg:#1A1318; --card:#221A23; --ink:#EFE9EC; --muted:#988D9E; --line:#342837;\\n  --accent:#B99AAE; --accent2:#8F6A82;\\n  --n1:#6FCF97; --n2:#6D97B5; --n3:#E3C089; --n4:#9B8CC4; --n5:#988D9E;\\n  --compl:#E3C089; --med:#B99AAE; --vac:#5BC0BB; --ale:#F2A9B6;\\n  --off:#C4B8C7; --eco:#C99AAE; --ali:#7FBF9A;\\n}', 'tokens sombre (famille B)');
if (!found.includes('tokens sombre (famille B)')) {
  repR(/html\.dark\{\s*--bleu:#38bdf8;--teal:#2dd4bf;--encre:#e7eefb;--gris:#95a5c2;--fond:#0a1120;--carte:#101a30;\s*--vert:#4ade80;--ambre:#fbbf24;--rouge:#f87171;--bord:#22334f;\s*\}/,
    'html.dark{--bleu:#B99AAE;--teal:#5BC0BB;--encre:#EFE9EC;--gris:#988D9E;--fond:#1A1318;--carte:#221A23;--vert:#6FCF97;--ambre:#E3C089;--rouge:#F2A9B6;--bord:#342837;--corps:#C4B8C7}', 'tokens sombre (pv-skin)');
}
if (!found.includes('tokens sombre (pv-skin)')) {
  rep('html.dark{--encre:#e2e8f0;--fond:#0b1120;--carte:#151b28;--bord:#28324a;--gris:#94a3b8}',
    'html.dark{--bleu:#B99AAE;--teal:#5BC0BB;--encre:#EFE9EC;--gris:#988D9E;--fond:#1A1318;--carte:#221A23;--vert:#6FCF97;--ambre:#E3C089;--rouge:#F2A9B6;--bord:#342837;--corps:#C4B8C7}', 'tokens sombre (famille A simple)');
}
/* typo famille B */
repR(/body\{font-family:"Segoe UI", system-ui, -apple-system, sans-serif; background:var\(--bg\); color:var\(--ink\); line-height:1\.55;([^}]*)\}/,
  'body{font-family:var(--sans); background:var(--bg); color:var(--ink); line-height:1.6;$1}', 'typo (famille B)');
if (!found.includes('typo (famille B)')) {
  repR(/body\{font-family:'Segoe UI',system-ui,-apple-system,sans-serif;background:var\(--fond\);color:var\(--encre\);line-height:1\.5[0-9]?\}/,
    'body{font-family:var(--sans);background:var(--fond);color:var(--encre);line-height:1.6;-webkit-font-smoothing:antialiased}::selection{background:rgba(113,75,103,.18)}html{scrollbar-color:rgba(113,75,103,.22) transparent}::-webkit-scrollbar{width:8px;height:8px}::-webkit-scrollbar-thumb{background:rgba(113,75,103,.22);border-radius:8px}::-webkit-scrollbar-track{background:transparent}', 'typo (famille A)');
}
/* héro : famille B = gradient var(--accent) → carte claire éditoriale — APPLICATION DIFFÉRÉE
   (d'abord un run de diagnostic sur .hwrap/.tag/.meta/.tabs pour éviter le blanc-sur-blanc) */
const APPLY_HERO = process.env.PV_HERO === '1';
if (APPLY_HERO) {
  repR(/header\{background:linear-gradient\(135deg,var\(--accent\),var\(--accent2\)\); color:#fff;([^}]*)\}/,
    'header{background:var(--card);border:1px solid var(--line);border-radius:10px;color:var(--ink);text-align:center;$1}header::after{content:"";display:block;width:56px;height:2px;background:var(--accent);margin:16px auto 0}', 'héro (famille B)');
  if (!found.includes('héro (famille B)')) {
    repR(/header\{background:linear-gradient\(135deg,var\(--teal\),var\(--bleu\)\);color:#fff;[^}]*\}/,
      'header{background:var(--carte);border:1px solid var(--bord);border-radius:10px;padding:44px 32px 38px;margin-bottom:20px;box-shadow:none;text-align:center;position:relative}header::after{content:"";display:block;width:56px;height:2px;background:var(--bleu);margin:16px auto 0}', 'héro (famille A)');
  }
}
/* watercolor -> aurore (supprime le bandeau tricolore) */
const wc = out.indexOf('<style id="pv-watercolor">');
if (wc >= 0) {
  const we = out.indexOf('</style>', wc);
  out = out.slice(0, wc) + '<style id="pv-watercolor">\n/* Fond éditorial aurore — design 2027 (suit html.dark). Ne pas supprimer. */\nhtml{background:#FBFAFB}\nbody{background:transparent !important}\nbody::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:' + AURORE_LIGHT + '}\nhtml.dark{background:#1A1318}\nhtml.dark body::before{background:' + AURORE_DARK + '}\n@media print{html,body{background:#fff !important}body::before{content:none}}\n</style>' + out.slice(we + 8);
  found.push('watercolor→aurore');
} else miss.push('watercolor (bloc absent)');
/* chips / tabs actifs : teal -> aubergine (générique) */
for (const sel of ['.chip', '.vtgl button', '.mchip', '.tab']) {
  const re = new RegExp(sel.replace('.', '\\.') + '\\.on\\{([^}]*)\\}');
  const m = out.match(re);
  if (m && m[1].includes('var(--teal)')) { out = out.replace(re, sel + '.on{' + m[1].replace(/var\(--teal\)/g, 'var(--bleu)') + '}'); found.push(sel + '.on aubergine'); }
  else miss.push(sel + '.on (absent ou déjà ok)');
}
/* h1 serif (variantes) */
if (!found.includes('h1 serif')) {
  repR(/header h1\{font-size:1\.[0-9]+rem;letter-spacing:\.2px;margin-right:44px\}/, 'header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--encre);margin-right:44px}', 'h1 serif (variante mrg)');
  if (!found.includes('h1 serif (variante mrg)')) repR(/header h1\{[^}]*font-size:1\.[0-9]+rem[^}]*\}/, 'header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--encre)}', 'h1 serif (générique)');
}
/* sub (variantes) */
if (!found.includes('sub')) {
  repR(/header \.sub\{margin-top:6px;font-size:\.9[0-9]+rem;opacity:\.9[0-9]*;max-width:[^}]*\}/, 'header .sub{margin-top:12px;font-size:.95rem;opacity:1;color:var(--gris);max-width:720px;margin-left:auto;margin-right:auto;line-height:1.65}', 'sub (variante mw)');
  if (!found.includes('sub (variante mw)')) repR(/header \.sub\{[^}]*\}/, 'header .sub{margin-top:12px;font-size:.95rem;opacity:1;color:var(--gris);max-width:720px;margin-left:auto;margin-right:auto;line-height:1.65}', 'sub (générique)');
}
/* tokens sombres famille A simple (si pas de pv-skin) */
if (!found.includes('tokens sombre (pv-skin)')) {
  rep('html.dark{--encre:#e2e8f0;--fond:#0b1120;--carte:#151b28;--bord:#28324a;--gris:#94a3b8}',
    'html.dark{--bleu:#B99AAE;--teal:#5BC0BB;--encre:#EFE9EC;--gris:#988D9E;--fond:#1A1318;--carte:#221A23;--vert:#6FCF97;--ambre:#E3C089;--rouge:#F2A9B6;--bord:#342837;--corps:#C4B8C7}', 'tokens sombre (famille A simple)');
}
L('ancres design : ✓ ' + found.join(', '));
if (miss.length) L('ancres non trouvées (informationnelles) : ' + miss.join(', '));
/* DIAGNOSTIC : dumper les fragments CSS utiles pour ajuster les ancres */
const diag = [];
const dmp = (tag, re) => { const m = out.match(re); diag.push(tag + ' : ' + (m ? JSON.stringify(m[0].slice(0, 400)) : 'ABSENT')); };
dmp(':root', /:root\{[^}]*\}/);
dmp('body-font', /body\{font-family:[^}]*\}/);
dmp('header-1', /header\{[^}]*\}/);
dmp('html.dark', /html\.dark\{[^}]*\}/);
dmp('header h1', /header h1\{[^}]*\}/);
dmp('.hwrap', /header \.hwrap\{[^}]*\}|\.hwrap\{[^}]*\}/);
dmp('.tag', /header \.tag\{[^}]*\}|\.tag\{[^}]*\}/);
dmp('.meta', /header \.meta\{[^}]*\}|\.meta\{[^}]*\}/);
dmp('.tabs', /header \.tabs\{[^}]*\}|\.tabs\{[^}]*\}/);
dmp('.tab', /header \.tab\{[^}]*\}|\.tab\{[^}]*\}/);
dmp('.tab.on', /header \.tab\.on\{[^}]*\}|\.tab\.on\{[^}]*\}/);
dmp('.themebtn', /\.themebtn\{[^}]*\}/);
diag.forEach(d => L('DIAG ' + d));

/* ---------- 3. nav + rail + metas ---------- */
if (!out.includes('id="pvnav"')) {
  const b = out.indexOf('<body>');
  if (b < 0) die('<body> introuvable');
  out = out.slice(0, b + 6) + '\n  ' + NAVHTML + '\n' + out.slice(b + 6);
  const lastStyle = out.lastIndexOf('</style>');
  out = out.slice(0, lastStyle) + '\n' + NAVCSS + RAILCSS + MOBCSS + '\n' + out.slice(lastStyle);
  found.push('nav+rail injectés');
}
out = out.replace(/(<meta name="theme-color" media="\(prefers-color-scheme: light\)" content=")#[0-9a-f]{6}(")/, '$1#714B67$2')
         .replace(/(<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content=")#[0-9a-f]{6}(")/, '$1#1A1318$2');
if (out.includes('#0d5b8c')) { out = out.split('#0d5b8c').join('#714B67'); found.push('résidus bleu vieux remplacés'); }

/* ---------- 4. VÉRIFICATIONS ---------- */
const scriptsApres = [...out.matchAll(/<script[\s\S]*?<\/script>/g)].map(m => m[0]);
if (scriptsApres.length !== scriptsAvant.length || !scriptsAvant.every((s, i) => s === scriptsApres[i])) die('scripts non identiques');
try { scriptsApres.forEach(s => new vm.Script(s.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''))); } catch (e) { die('syntaxe script : ' + e.message); }
const apres = counts(out);
if (JSON.stringify(apres) !== JSON.stringify(avant)) die('comptes de tableaux modifiés : ' + JSON.stringify(apres) + ' vs ' + JSON.stringify(avant));
if (out.split('\n').some(l => /<script[^>]*>./.test(l) || /.<\/script>/.test(l))) die('balise script collée à du code (site-check KO)');
/* pv-check */
fs.writeFileSync(path.join(ROOT, 'index-2027-candidate.html'), out);
let pvOk = false;
try { const r = execFileSync('node', [path.join(ROOT, 'scripts', 'pv-check.cjs'), path.join(ROOT, 'index-2027-candidate.html')], { encoding: 'utf8' }); pvOk = !r.includes('✗'); L('pv-check : ' + r.trim().split('\n')[0]); } catch (e) { L('pv-check erreur : ' + e.message); }
if (!pvOk) die('pv-check échoue');
fs.unlinkSync(path.join(ROOT, 'index-2027-candidate.html'));
if (!out.includes('#714B67')) die('tokens 2027 absents');
if (out.includes('pv-watercolor') && /bandeau|tricolore/i.test(out)) { /* le bandeau est dans le watercolor remplacé — rien */ }

/* ---------- 5. ÉCRIRE + statut ---------- */
fs.writeFileSync(IDX, out);
L('APRÈS : ' + JSON.stringify(counts(out)) + ' | taille ' + out.length);
fs.writeFileSync(path.join(ROOT, 'design-2027-STATUS.md'), '# Design 2027 index — OK\n\n' + status.map(s => '- ' + s).join('\n') + '\n');
L('✅ index.html relooké, prêt à committer.');
