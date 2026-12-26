#!/usr/bin/env node
/* DESIGN-2027-INDEX v4 — applique le design 2027 Éditorial + nav commune à index.html.
   Exécuté par .github/workflows/design-2027.yml (le fichier de 3,3 Mo est inaccessible
   aux sessions Vibe : cette Action est le seul agent avec un accès complet).
   Structure d'index = famille B (--bg/--card/--ink/--muted/--line/--accent) + header .hwrap/.tag/.meta/.tabs.
   Sécurités : comptes de tableaux identiques avant/après ; pv-check 0 erreur ;
   scripts byte-identiques ; échec → design-2027-STATUS.md sans écrire index.html. */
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
  for (const name of ['REVUES', 'RECO', 'PEDI', 'ALGOS']) {
    const m = h.match(new RegExp('const ' + name + ' = (\\[[\\s\\S]*?\\n]);'));
    if (!m) { out[name] = null; continue; }
    try { out[name] = vm.runInNewContext('(' + m[1] + ')').length; } catch (e) { out[name] = 'ERR:' + e.message; }
  }
  return out;
}
const avant = counts(html);
L('AVANT : ' + JSON.stringify(avant) + ' | taille ' + html.length);

if (html.includes('--bg:#FBFAFB') && html.includes('id="pvnav"')) {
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
const railIndex = rail[0].replace(' class="on"', '').replace('href="index.html" title="Accueil"', 'href="#" title="Accueil (page courante)"');
const NAVHTML = railIndex + '\n' + pvtop[0] + '\n' + pvnav[0];

/* ---------- 2. design ---------- */
let out = html;
const found = [], miss = [];
function repR(re, nw, tag) { const m = out.match(re); if (m && m.length === 1) { out = out.replace(re, nw); found.push(tag); } else miss.push(tag + ' (' + (m ? m.length : 0) + ' match)'); }
function rep(o, nw, tag) { if (out.includes(o) && out.split(o).length === 2) { out = out.replace(o, nw); found.push(tag); } else miss.push(tag); }
function repAll(o, nw, tag) { const n = out.split(o).length - 1; if (n >= 1) { out = out.split(o).join(nw); found.push(tag + ' (' + n + '×)'); } else miss.push(tag); }
const SERIF = "'Playfair Display','Freight Display Pro','Lora',Georgia,'Times New Roman',serif";
const SANS = "'Inter','Inter var',-apple-system,'Segoe UI Variable','Segoe UI',Roboto,system-ui,sans-serif";
const AURORE_LIGHT = 'radial-gradient(56rem 32rem at 50% -12%,rgba(113,75,103,.05),transparent 65%),linear-gradient(180deg,#FDFCFD 0%,#F9F7F9 100%)';
const AURORE_DARK = 'radial-gradient(56rem 32rem at 50% -12%,rgba(185,154,174,.07),transparent 65%),linear-gradient(180deg,#1C141B 0%,#181017 100%)';
const H6 = '[0-9a-fA-F]{6}';

/* tokens clair famille B (majuscules possibles dans les hex) */
repR(new RegExp(':root\\{\\s*--bg:#f4f6f9; --card:#ffffff; --ink:#16213a; --muted:#5b6478; --line:#e3e8f0;\\s*--accent:#' + H6 + '; --accent2:#' + H6 + ';\\s*--n1:#' + H6 + '; --n2:#' + H6 + '; --n3:#' + H6 + '; --n4:#' + H6 + '; --n5:#' + H6 + ';\\s*--compl:#' + H6 + '; --med:#' + H6 + '; --vac:#' + H6 + '; --ale:#' + H6 + ';\\s*--off:#' + H6 + '; --eco:#' + H6 + '; --ali:#' + H6 + ';\\s*\\}'),
  ':root{\n    --bg:#FBFAFB; --card:#ffffff; --ink:#1F1B20; --muted:#837B86; --line:#E9E5E9;\n    --accent:#714B67; --accent2:#5C3B53;\n    --n1:#2F7D5B; --n2:#46698A; --n3:#9A6A2F; --n4:#8B7BA8; --n5:#837B86;\n    --compl:#A87F1F; --med:#714B67; --vac:#0A9491; --ale:#A94A5C;\n    --off:#544C56; --eco:#96547E; --ali:#4A7D62;\n    --serif:' + SERIF + '; --sans:' + SANS + ';\n  }', 'tokens clair (famille B)');
/* tokens sombre famille B (peut déjà être éditorial) */
if (!out.includes('html.dark{\n  --bg:#1A1318')) {
  repR(new RegExp('html\\.dark\\{\\s*--bg:#0a1120; --card:#101a30; --ink:#e7eefb; --muted:#95a5c2; --line:#22334f;\\s*--accent:#' + H6 + '; --accent2:#' + H6 + ';\\s*--n1:#' + H6 + '; --n2:#' + H6 + '; --n3:#' + H6 + '; --n4:#' + H6 + '; --n5:#' + H6 + ';\\s*--compl:#' + H6 + '; --med:#' + H6 + '; --vac:#' + H6 + '; --ale:#' + H6 + ';\\s*--off:#' + H6 + '; --eco:#' + H6 + '; --ali:#' + H6 + ';\\s*\\}'),
    'html.dark{\n  --bg:#1A1318; --card:#221A23; --ink:#EFE9EC; --muted:#988D9E; --line:#342837;\n  --accent:#B99AAE; --accent2:#8F6A82;\n  --n1:#6FCF97; --n2:#6D97B5; --n3:#E3C089; --n4:#9B8CC4; --n5:#988D9E;\n  --compl:#E3C089; --med:#B99AAE; --vac:#5BC0BB; --ale:#F2A9B6;\n  --off:#C4B8C7; --eco:#C99AAE; --ali:#7FBF9A;\n}', 'tokens sombre (famille B)');
}
/* typo (2 exemplaires → global) */
repAll('body{font-family:"Segoe UI", system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--ink); line-height:1.55;',
  'body{font-family:var(--sans); background:var(--bg); color:var(--ink); line-height:1.6;', 'typo (famille B)');
/* héro : carte claire éditoriale + restylage des éléments blancs du header (global : peut exister en 2 exemplaires) */
{
  const reH = /header\{background:linear-gradient\(135deg,var\(--accent\),var\(--accent2\)\); color:#fff;([^}]*)\}/g;
  const n = (out.match(reH) || []).length;
  if (n >= 1) { out = out.replace(reH, 'header{background:var(--card);border:1px solid var(--line);border-radius:10px;color:var(--ink);text-align:center;$1}header::after{content:"";display:block;width:56px;height:2px;background:var(--accent);margin:16px auto 0}'); found.push('héro carte claire (' + n + '×)'); }
  else miss.push('héro carte claire (0 match)');
}
rep('.tab{background:rgba(255,255,255,.15); border:1.5px solid rgba(255,255,255,.4); color:#fff; padding:7px 14px; border-radius:9px; cursor:pointer; font-size:.9rem}',
  '.tab{background:rgba(113,75,103,.06); border:1.5px solid var(--line); color:var(--ink); padding:7px 14px; border-radius:9px; cursor:pointer; font-size:.9rem}', 'tab clair');
rep('.tab.on{background:#fff; color:var(--accent2); font-weight:700; border-color:#fff}',
  '.tab.on{background:var(--accent); color:#fff; font-weight:700; border-color:var(--accent)}', 'tab.on aubergine');
rep('.themebtn{position:absolute;top:14px;right:16px;z-index:60;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.14);color:#fff;',
  '.themebtn{position:absolute;top:14px;right:16px;z-index:60;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);', 'themebtn clair');
/* h1 serif (var(--serif) désormais défini ; remplace aussi l'ancien h1 générique --encre) */
repR(/header h1\{[^}]*\}/, 'header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--ink)}', 'h1 serif');
/* watercolor -> aurore */
const wc = out.indexOf('<style id="pv-watercolor">');
if (wc >= 0) {
  const we = out.indexOf('</style>', wc);
  out = out.slice(0, wc) + '<style id="pv-watercolor">\n/* Fond éditorial aurore — design 2027 (suit html.dark). Ne pas supprimer. */\nhtml{background:#FBFAFB}\nbody{background:transparent !important}\nbody::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:' + AURORE_LIGHT + '}\nhtml.dark{background:#1A1318}\nhtml.dark body::before{background:' + AURORE_DARK + '}\n@media print{html,body{background:#fff !important}body::before{content:none}}\n</style>' + out.slice(we + 8);
  found.push('watercolor→aurore');
} else miss.push('watercolor (bloc absent)');
/* sélection + scrollbars éditoriaux */
if (!out.includes('::selection{background:rgba(113,75,103,.18)}')) {
  const ls = out.lastIndexOf('</style>');
  out = out.slice(0, ls) + '\n/* design 2027 éditorial */\n::selection{background:rgba(113,75,103,.18)}\nhtml{scrollbar-color:rgba(113,75,103,.22) transparent}\n::-webkit-scrollbar{width:8px;height:8px}\n::-webkit-scrollbar-thumb{background:rgba(113,75,103,.22);border-radius:8px}\n::-webkit-scrollbar-track{background:transparent}\n' + out.slice(ls);
  found.push('polish éditorial');
}
L('ancres design : ✓ ' + found.join(', '));
if (miss.length) L('ancres non trouvées (informationnelles) : ' + miss.join(', '));

/* ---------- 3. nav + rail + metas ---------- */
if (!out.includes('id="pvnav"')) {
  const b = out.indexOf('<body>');
  if (b < 0) die('<body> introuvable');
  out = out.slice(0, b + 6) + '\n  ' + NAVHTML + '\n' + out.slice(b + 6);
  const lastStyle = out.lastIndexOf('</style>');
  out = out.slice(0, lastStyle) + '\n' + NAVCSS + RAILCSS + MOBCSS + '\n' + out.slice(lastStyle);
  found.push('nav+rail injectés');
}
out = out.replace(/(<meta name="theme-color" media="\(prefers-color-scheme: light\)" content=")[#0-9a-fA-F]{6}(")/, '$1#714B67$2')
         .replace(/(<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content=")[#0-9a-fA-F]{6}(")/, '$1#1A1318$2');

/* ---------- 4. VÉRIFICATIONS ---------- */
const scriptsApres = [...out.matchAll(/<script[\s\S]*?<\/script>/g)].map(m => m[0]);
if (scriptsApres.length !== scriptsAvant.length || !scriptsAvant.every((s, i) => s === scriptsApres[i])) die('scripts non identiques');
try { scriptsApres.forEach(s => new vm.Script(s.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, ''))); } catch (e) { die('syntaxe script : ' + e.message); }
const apres = counts(out);
if (JSON.stringify(apres) !== JSON.stringify(avant)) die('comptes de tableaux modifiés : ' + JSON.stringify(apres) + ' vs ' + JSON.stringify(avant));
if (out.split('\n').some(l => /<script[^>]*>./.test(l) || /.<\/script>/.test(l))) die('balise script collée à du code (site-check KO)');
fs.writeFileSync(path.join(ROOT, 'index-2027-candidate.html'), out);
let pvOk = false;
try { const r = execFileSync('node', [path.join(ROOT, 'scripts', 'pv-check.cjs'), path.join(ROOT, 'index-2027-candidate.html')], { encoding: 'utf8' }); pvOk = !r.includes('✗'); L('pv-check : ' + r.trim().split('\n')[0]); } catch (e) { L('pv-check erreur : ' + e.message); }
if (!pvOk) die('pv-check échoue');
fs.unlinkSync(path.join(ROOT, 'index-2027-candidate.html'));
if (!out.includes('--bg:#FBFAFB')) die('tokens 2027 clair absents');

/* ---------- 5. ÉCRIRE + statut ---------- */
fs.writeFileSync(IDX, out);
L('APRÈS : ' + JSON.stringify(counts(out)) + ' | taille ' + out.length);
fs.writeFileSync(path.join(ROOT, 'design-2027-STATUS.md'), '# Design 2027 index — OK\n\n' + status.map(s => '- ' + s).join('\n') + '\n');
L('✅ index.html relooké, prêt à committer.');
