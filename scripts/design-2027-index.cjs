#!/usr/bin/env node
/* DESIGN-2027-INDEX v5 — design 2027 Éditorial + nav commune sur index.html (famille B)
   + ÉDITORIALISATION DU PV-SKIN (le bloc pv-skin restait bleu vieux : .tab blancs sur
   carte blanche = illisible). Ancres exactes vérifiées via dump-frag (design-queue/frag-index.txt). */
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

if (html.includes('--bg:#FBFAFB') && html.includes('id="pvnav"') && !html.includes('#0a3d6b')) {
  L('✅ index.html déjà en design 2027 + nav + pv-skin éditorial — rien à faire.');
  fs.writeFileSync(path.join(ROOT, 'design-2027-STATUS.md'), '# Design 2027 index — DÉJÀ DÉPLOYÉ\n\n' + status.map(s => '- ' + s).join('\n') + '\n');
  process.exit(0);
}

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

/* ============ A. tokens + structure (déjà joués en v4 — idempotents) ============ */
repR(new RegExp(':root\\{\\s*--bg:#f4f6f9; --card:#ffffff; --ink:#16213a; --muted:#5b6478; --line:#e3e8f0;\\s*--accent:#' + H6 + '; --accent2:#' + H6 + ';\\s*--n1:#' + H6 + '; --n2:#' + H6 + '; --n3:#' + H6 + '; --n4:#' + H6 + '; --n5:#' + H6 + ';\\s*--compl:#' + H6 + '; --med:#' + H6 + '; --vac:#' + H6 + '; --ale:#' + H6 + ';\\s*--off:#' + H6 + '; --eco:#' + H6 + '; --ali:#' + H6 + ';\\s*\\}'),
  ':root{\n    --bg:#FBFAFB; --card:#ffffff; --ink:#1F1B20; --muted:#837B86; --line:#E9E5E9;\n    --accent:#714B67; --accent2:#5C3B53;\n    --n1:#2F7D5B; --n2:#46698A; --n3:#9A6A2F; --n4:#8B7BA8; --n5:#837B86;\n    --compl:#A87F1F; --med:#714B67; --vac:#0A9491; --ale:#A94A5C;\n    --off:#544C56; --eco:#96547E; --ali:#4A7D62;\n    --serif:' + SERIF + '; --sans:' + SANS + ';\n  }', 'tokens clair (famille B)');
if (!out.includes('html.dark{\n  --bg:#1A1318')) {
  repR(new RegExp('html\\.dark\\{\\s*--bg:#0a1120; --card:#101a30; --ink:#e7eefb; --muted:#95a5c2; --line:#22334f;\\s*--accent:#' + H6 + '; --accent2:#' + H6 + ';\\s*--n1:#' + H6 + '; --n2:#' + H6 + '; --n3:#' + H6 + '; --n4:#' + H6 + '; --n5:#' + H6 + ';\\s*--compl:#' + H6 + '; --med:#' + H6 + '; --vac:#' + H6 + '; --ale:#' + H6 + ';\\s*--off:#' + H6 + '; --eco:#' + H6 + '; --ali:#' + H6 + ';\\s*\\}'),
    'html.dark{\n  --bg:#1A1318; --card:#221A23; --ink:#EFE9EC; --muted:#988D9E; --line:#342837;\n  --accent:#B99AAE; --accent2:#8F6A82;\n  --n1:#6FCF97; --n2:#6D97B5; --n3:#E3C089; --n4:#9B8CC4; --n5:#988D9E;\n  --compl:#E3C089; --med:#B99AAE; --vac:#5BC0BB; --ale:#F2A9B6;\n  --off:#C4B8C7; --eco:#C99AAE; --ali:#7FBF9A;\n}', 'tokens sombre (famille B)');
}
repAll('body{font-family:"Segoe UI", system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--ink); line-height:1.55;',
  'body{font-family:var(--sans); background:var(--bg); color:var(--ink); line-height:1.6;', 'typo (famille B)');
{
  const reH = /header\{background:linear-gradient\(135deg,var\(--accent\),var\(--accent2\)\); color:#fff;([^}]*)\}/g;
  const n = (out.match(reH) || []).length;
  if (n >= 1) { out = out.replace(reH, 'header{background:var(--card);border:1px solid var(--line);border-radius:10px;color:var(--ink);text-align:center;$1}header::after{content:"";display:block;width:56px;height:2px;background:var(--accent);margin:16px auto 0}'); found.push('héro carte claire (' + n + '×)'); }
  else miss.push('héro carte claire (0 match — déjà ok)');
}
rep('.tab{background:rgba(255,255,255,.15); border:1.5px solid rgba(255,255,255,.4); color:#fff; padding:7px 14px; border-radius:9px; cursor:pointer; font-size:.9rem}',
  '.tab{background:rgba(113,75,103,.06); border:1.5px solid var(--line); color:var(--ink); padding:7px 14px; border-radius:9px; cursor:pointer; font-size:.9rem}', 'tab clair (style principal)');
rep('.tab.on{background:#fff; color:var(--accent2); font-weight:700; border-color:#fff}',
  '.tab.on{background:var(--accent); color:#fff; font-weight:700; border-color:var(--accent)}', 'tab.on aubergine (style principal)');
rep('.themebtn{position:absolute;top:14px;right:16px;z-index:60;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.14);color:#fff;',
  '.themebtn{position:absolute;top:14px;right:16px;z-index:60;width:42px;height:42px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);', 'themebtn clair');
repR(/header h1\{[^}]*\}/, 'header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--ink)}', 'h1 serif');
const wc = out.indexOf('<style id="pv-watercolor">');
if (wc >= 0 && !out.includes('Fond éditorial aurore')) {
  const we = out.indexOf('</style>', wc);
  out = out.slice(0, wc) + '<style id="pv-watercolor">\n/* Fond éditorial aurore — design 2027 (suit html.dark). Ne pas supprimer. */\nhtml{background:#FBFAFB}\nbody{background:transparent !important}\nbody::before{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:' + AURORE_LIGHT + '}\nhtml.dark{background:#1A1318}\nhtml.dark body::before{background:' + AURORE_DARK + '}\n@media print{html,body{background:#fff !important}body::before{content:none}}\n</style>' + out.slice(we + 8);
  found.push('watercolor→aurore');
}
if (!out.includes('::selection{background:rgba(113,75,103,.18)}') || out.includes('::selection{background:rgba(13,91,140,.18)}')) {
  const ls = out.lastIndexOf('</style>');
  out = out.slice(0, ls) + '\n/* design 2027 éditorial */\n::selection{background:rgba(113,75,103,.18)}\nhtml{scrollbar-color:rgba(113,75,103,.22) transparent}\n::-webkit-scrollbar{width:8px;height:8px}\n::-webkit-scrollbar-thumb{background:rgba(113,75,103,.22);border-radius:8px}\n::-webkit-scrollbar-track{background:transparent}\n' + out.slice(ls);
  found.push('polish éditorial');
}

/* ============ B. NAV + RAIL (idempotent) ============ */
const navStart = th.indexOf('/* ==== SIDEBAR 2027');
const railStart = th.indexOf('/*PV-RAIL-v1*/');
const mobStart = th.indexOf('/*PV-MOBILE-v1*/');
if (navStart < 0 || railStart < 0 || mobStart < 0) die('theses.html : blocs nav/rail/mobile introuvables');
const mobEnd = th.indexOf('</style>', mobStart);
const NAVCSS = th.slice(navStart, railStart);
const RAILCSS = th.slice(railStart, mobStart);
const MOBCSS = th.slice(mobStart, mobEnd);
const pvtop = th.match(/<div id="pvtop">[\s\S]*?<\/nav><\/div>/);
const pvnav = th.match(/<nav id="pvnav">[\s\S]*?<\/nav>/);
const rail = th.match(/<nav class="pv-rail"[\s\S]*?<\/nav>/);
if (!pvtop || !pvnav || !rail) die('theses.html : HTML nav/rail introuvable');
if (!out.includes('id="pvnav"')) {
  const railIndex = rail[0].replace(' class="on"', '').replace('href="index.html" title="Accueil"', 'href="#" title="Accueil (page courante)"');
  const b = out.indexOf('<body>');
  if (b < 0) die('<body> introuvable');
  out = out.slice(0, b + 6) + '\n  ' + railIndex + '\n' + pvtop[0] + '\n' + pvnav[0] + '\n' + out.slice(b + 6);
  const lastStyle = out.lastIndexOf('</style>');
  out = out.slice(0, lastStyle) + '\n' + NAVCSS + RAILCSS + MOBCSS + '\n' + out.slice(lastStyle);
  found.push('nav+rail injectés');
}
out = out.replace(/(<meta name="theme-color" media="\(prefers-color-scheme: light\)" content=")[#0-9a-fA-F]{6}(")/, '$1#714B67$2')
         .replace(/(<meta name="theme-color" media="\(prefers-color-scheme: dark\)" content=")[#0-9a-fA-F]{6}(")/, '$1#1A1318$2');

/* ============ C. PV-SKIN ÉDITORIALISATION (le correctif de lisibilité) ============ */
/* — clair — */
rep('::selection{background:rgba(13,91,140,.18)}', '::selection{background:rgba(113,75,103,.18)}', 'skin ::selection');
rep('::-webkit-scrollbar-thumb{background:#c3cfe0;border-radius:8px;border:2px solid transparent;background-clip:content-box}',
  '::-webkit-scrollbar-thumb{background:rgba(113,75,103,.25);border-radius:8px;border:2px solid transparent;background-clip:content-box}', 'skin scrollbar');
rep('::-webkit-scrollbar-thumb:hover{background:#9fb2cc;border:2px solid transparent;background-clip:content-box}',
  '::-webkit-scrollbar-thumb:hover{background:rgba(113,75,103,.4);border:2px solid transparent;background-clip:content-box}', 'skin scrollbar hover');
rep('header::before{content:"";position:absolute;inset:0;z-index:0;pointer-events:none;background:radial-gradient(720px 280px at 88% -50%,rgba(56,189,248,.32),transparent 60%),radial-gradient(560px 240px at -8% 115%,rgba(16,185,129,.22),transparent 60%)}',
  '/* halos supprimés (design 2027 éditorial) */', 'skin halos clair supprimés');
rep('header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--encre)}',
  'header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--ink)}', 'skin h1 ink');
rep('header .meta span{border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(4px)}',
  'header .meta span{border:1px solid var(--line)}', 'skin meta span');
rep('.tab{border-radius:11px;background:rgba(255,255,255,.12);border:1.5px solid rgba(255,255,255,.28);font-weight:600}',
  '.tab{border-radius:11px;background:rgba(113,75,103,.06);border:1.5px solid var(--line);font-weight:600}', 'skin tab clair');
rep('.tab:hover{background:rgba(255,255,255,.22)}', '.tab:hover{background:rgba(113,75,103,.12)}', 'skin tab hover');
rep('.tab.on{background:#fff;color:#0a3d6b;box-shadow:0 6px 16px rgba(0,20,40,.28)}',
  '.tab.on{background:var(--accent);color:#fff;box-shadow:0 4px 14px rgba(113,75,103,.3)}', 'skin tab.on aubergine');
rep('.chip.on{background:linear-gradient(135deg,#0a5a97,#0e6e68);border-color:transparent;box-shadow:0 3px 10px rgba(10,90,151,.28)}',
  '.chip.on{background:var(--accent);border-color:transparent;box-shadow:0 3px 10px rgba(113,75,103,.28)}', 'skin chip.on aubergine');
rep('.printbtn{background:linear-gradient(135deg,#0a5a97,#0e6e68);box-shadow:0 3px 10px rgba(10,90,151,.25)}',
  '.printbtn{background:var(--accent);box-shadow:0 3px 10px rgba(113,75,103,.25)}', 'skin printbtn aubergine');
rep('.asrc b{display:block;margin-bottom:6px;color:#0f766e}', '.asrc b{display:block;margin-bottom:6px;color:#0A9491}', 'asrc b teal');
rep('.asrc a{color:#0f766e;text-decoration:underline;text-underline-offset:2px}', '.asrc a{color:#0A9491;text-decoration:underline;text-underline-offset:2px}', 'asrc a teal');
/* — sombre — */
rep('html.dark ::selection{background:rgba(83,193,245,.28)}', 'html.dark ::selection{background:rgba(185,154,174,.45)}', 'skin dark selection');
rep('::-webkit-scrollbar-thumb{background:#2a3c5e;border:2px solid transparent;background-clip:content-box}',
  '::-webkit-scrollbar-thumb{background:#4A3850;border:2px solid transparent;background-clip:content-box}', 'skin dark scrollbar');
rep('::-webkit-scrollbar-thumb:hover{background:#3d5482;border:2px solid transparent;background-clip:content-box}',
  '::-webkit-scrollbar-thumb:hover{background:#5A4660;border:2px solid transparent;background-clip:content-box}', 'skin dark scrollbar hover');
rep('html.dark input::placeholder{color:#5b6b8a}', 'html.dark input::placeholder{color:#988D9E}', 'skin dark placeholder');
rep('html.dark header{background:linear-gradient(130deg,#0d1f38 0%,#0b2b47 52%,#0c3a38 125%)}',
  'html.dark header{background:var(--card);border-color:var(--line)}', 'skin dark header prune');
rep('html.dark header::before{background:radial-gradient(720px 280px at 88% -50%,rgba(56,189,248,.16),transparent 60%),radial-gradient(560px 240px at -8% 115%,rgba(45,212,191,.12),transparent 60%)}',
  '/* halos sombres supprimés (design 2027 éditorial) */', 'skin dark halos supprimés');
rep('html.dark .tab.on{background:#e8effa;color:#0b2b47}', 'html.dark .tab.on{background:var(--accent);color:#fff}', 'skin dark tab.on');
rep('html.dark .chip.on{background:linear-gradient(135deg,#0e7490,#0f766e);border-color:transparent;color:#fff}',
  'html.dark .chip.on{background:var(--accent);border-color:transparent;color:#fff}', 'skin dark chip.on');
rep('html.dark .chip.on .c{color:#d1fae5}', 'html.dark .chip.on .c{color:#F1E9F0}', 'skin dark chip .c');
rep('html.dark select:focus,html.dark input[type=search]:focus{box-shadow:0 0 0 3px rgba(83,193,245,.18)}',
  'html.dark select:focus,html.dark input[type=search]:focus{box-shadow:0 0 0 3px rgba(185,154,174,.25)}', 'skin dark focus');
rep('html.dark .res{color:#cbd7ea}', 'html.dark .res{color:#C4B8C7}', 'skin dark res');
rep('html.dark .yearsep{color:#8bd4fc}', 'html.dark .yearsep{color:#B99AAE}', 'skin dark yearsep');
rep('html.dark .b-dom{background:#12233c;color:#9fd0f5}', 'html.dark .b-dom{background:rgba(185,154,174,.16);color:#EFE9EC}', 'skin dark b-dom');
rep('html.dark .src a{background:rgba(83,193,245,.08);border-color:rgba(83,193,245,.3);color:var(--accent)}',
  'html.dark .src a{background:rgba(185,154,174,.1);border-color:rgba(185,154,174,.32);color:var(--accent)}', 'skin dark src a');
rep('html.dark .src a:hover{background:rgba(83,193,245,.16)}', 'html.dark .src a:hover{background:rgba(185,154,174,.18)}', 'skin dark src hover');
rep('html.dark .engines a{background:rgba(83,193,245,.08);border-color:rgba(83,193,245,.3);color:var(--accent)}',
  'html.dark .engines a{background:rgba(185,154,174,.1);border-color:rgba(185,154,174,.32);color:var(--accent)}', 'skin dark engines a');
rep('html.dark .engines a:hover{background:rgba(83,193,245,.16)}', 'html.dark .engines a:hover{background:rgba(185,154,174,.18)}', 'skin dark engines hover');
rep('html.dark .coibtn:hover{background:rgba(83,193,245,.12)}', 'html.dark .coibtn:hover{background:rgba(185,154,174,.14)}', 'skin dark coibtn hover');
rep('html.dark details.lgd summary{background:#16233c;color:#9fc6ef;border-color:var(--line)}',
  'html.dark details.lgd summary{background:var(--card);color:#C4B8C7;border-color:var(--line)}', 'skin dark lgd summary');
rep('html.dark details.lgd summary:hover{background:#1d2e4f}', 'html.dark details.lgd summary:hover{background:rgba(185,154,174,.12)}', 'skin dark lgd hover');
rep('html.dark details.lgd[open] summary{background:#0e7490;border-color:#0e7490;color:#fff}',
  'html.dark details.lgd[open] summary{background:var(--accent);border-color:var(--accent);color:#fff}', 'skin dark lgd open');
rep('html.dark .preset{background:#16233c;color:#8bd4fc;border-color:#2b3f63}',
  'html.dark .preset{background:var(--card);color:#B99AAE;border-color:var(--line)}', 'skin dark preset');
rep('html.dark .preset:hover{background:var(--accent);border-color:var(--accent);color:#0a1120}',
  'html.dark .preset:hover{background:var(--accent);border-color:var(--accent);color:#fff}', 'skin dark preset hover');
rep('html.dark .toolbar{background:rgba(10,17,32,.88);border-bottom-color:#1b2942}',
  'html.dark .toolbar{background:rgba(26,19,24,.88);border-bottom-color:#342837}', 'skin dark toolbar');
rep('html.dark .off b{color:#6ee7b7}', 'html.dark .off b{color:#6FCF97}', 'skin dark off b');
rep('html.dark .coib b{color:#f5b871}', 'html.dark .coib b{color:#E3C089}', 'skin dark coib b');
rep('html.dark .asrc b,html.dark .asrc a{color:#5eead4}', 'html.dark .asrc b,html.dark .asrc a{color:#5BC0BB}', 'skin dark asrc');

L('ancres design : ✓ ' + found.join(', '));
if (miss.length) L('ancres non trouvées (informationnelles) : ' + miss.join(', '));

/* ============ D. VÉRIFICATIONS ============ */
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
if (out.includes('#0a3d6b') || out.includes('.tab.on{background:#fff')) die('résidu pv-skin bleu : .tab.on blanc encore présent');
if (!out.includes('--bg:#FBFAFB')) die('tokens 2027 clair absents');

/* ============ E. ÉCRIRE + statut ============ */
fs.writeFileSync(IDX, out);
L('APRÈS : ' + JSON.stringify(counts(out)) + ' | taille ' + out.length);
fs.writeFileSync(path.join(ROOT, 'design-2027-STATUS.md'), '# Design 2027 index — OK (pv-skin éditorial)\n\n' + status.map(s => '- ' + s).join('\n') + '\n');
L('✅ index.html relooké (pv-skin inclus), prêt à committer.');
