'use strict';
/* DUMP-FRAG — extrait la partie lisible d'index.html (head + CSS + nav + header + toolbar)
   jusqu'au tableau REVUES, écrit dans design-queue/frag-index.txt pour lecture connector. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const h = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const cut = h.indexOf('const REVUES');
const frag = cut > 0 ? h.slice(0, cut) : h.slice(0, 200000);
fs.writeFileSync(path.join(ROOT, 'design-queue', 'frag-index.txt'), frag);
console.log('frag écrit : ' + frag.length + ' caractères (coupe à ' + cut + ')');
