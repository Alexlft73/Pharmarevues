#!/usr/bin/env node
// Ménage PharmaVeille : applique des correctifs exacts + scanne des motifs dans les HTML.
// Piloté par menage/menage.json (poussé dans le dépôt -> déclenche .github/workflows/menage.yml).
// Le commit/push est fait par le workflow, pas par ce script.
const fs = require('fs');
const path = require('path');

const ROOT = process.cwd();
const cfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'menage', 'menage.json'), 'utf8'));
const files = cfg.files || [];
const scan = cfg.scan || [];
const fixes = cfg.fixes || [];

const report = [];
report.push('# MENAGE_REPORT — ' + new Date().toISOString());
report.push('');
report.push('- fichiers scannés : ' + files.length);
report.push('- motifs : ' + scan.length);
report.push('- correctifs : ' + fixes.length);
report.push('');

let changed = false;

report.push('## Correctifs appliqués');
if (!fixes.length) report.push('- aucun');
for (const f of fixes) {
  const p = path.join(ROOT, f.file);
  if (!fs.existsSync(p)) { report.push('- ❌ ' + f.file + ' : fichier introuvable'); continue; }
  let s = fs.readFileSync(p, 'utf8');
  const n = s.split(f.find).length - 1;
  if (f.count != null && n !== f.count) {
    report.push('- ⚠️ ' + f.file + ' : motif trouvé ' + n + 'x, attendu ' + f.count + ' → AUCUN remplacement (sécurité)');
    continue;
  }
  s = s.split(f.find).join(f.replace);
  fs.writeFileSync(p, s);
  changed = true;
  report.push('- ✅ ' + f.file + ' : ' + n + ' remplacement(s) de « ' + f.find.slice(0, 100) + ' »');
}
report.push('');

report.push('## Scan');
for (const file of files) {
  const p = path.join(ROOT, file);
  if (!fs.existsSync(p)) { report.push('### ' + file + ' — INTROUVABLE'); continue; }
  const s = fs.readFileSync(p, 'utf8');
  let hits = 0;
  const lines = [];
  for (const pat of scan) {
    let count = 0;
    const push = (i) => {
      count++;
      if (count <= 15) {
        const ctx = s.slice(Math.max(0, i - 220), i + 280).replace(/\s+/g, ' ');
        lines.push('- **' + pat + '** @' + i + ' : …' + ctx + '…');
      }
    };
    if (pat.startsWith('re:')) {
      const re = new RegExp(pat.slice(3), 'gi');
      let m;
      while ((m = re.exec(s)) && count < 60) push(m.index);
    } else {
      let idx = 0;
      while ((idx = s.indexOf(pat, idx)) !== -1 && count < 60) { push(idx); idx += pat.length; }
    }
    if (count) { hits += count; lines.push('  → ' + count + ' occurrence(s) de « ' + pat + ' »'); }
  }
  if (hits) { report.push('### ' + file + ' — ' + hits + ' hit(s)'); report.push(...lines); report.push(''); }
}

fs.writeFileSync(path.join(ROOT, 'MENAGE_REPORT.md'), report.join('\n'));
console.log('changed=' + changed + ' reportLines=' + report.length);
