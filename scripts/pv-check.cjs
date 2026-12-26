/* PV-CHECK — contrôle de santé des pages PharmaVeille (debug automatisé)
   Usage : node pv-check.cjs <fichier.html> [<fichier2.html> ...]
   Sans argument : vérifie tous les fichiers HTML des artifacts + les copies -2027 du knowledge.
   Vérifie : syntaxe de CHAQUE bloc <script> (avec ligne de l'erreur), santé du pv-theme-init
   (bug connu : fermeture `);` manquante), tokens de design, cohérence clair/sombre, placeholders. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const args=process.argv.slice(2);
let files=args.length?args:[];
if(!files.length){
  try{ files=fs.readdirSync('/home/user/artifacts').filter(f=>f.endsWith('.html')).map(f=>'/home/user/artifacts/'+f); }catch(e){}
  try{ files=files.concat(fs.readdirSync('/home/user/knowledge/pharmaveille').filter(f=>/^.*-2027.*\.html$/.test(f)).map(f=>'/home/user/knowledge/pharmaveille/'+f)); }catch(e){}
}
const BUG='sync()});}catch(e){}})();';
const FIX='sync()});});}catch(e){}})();';
let nok=0,nbad=0;
files.forEach(f=>{
  if(!fs.existsSync(f)){ console.log('✗',f,'ABSENT'); nbad++; return; }
  const h=fs.readFileSync(f,'utf8');
  const ms=[...h.matchAll(/<script[\s\S]*?<\/script>/g)];
  const out=[];
  let bad=0;
  ms.forEach((m,i)=>{
    const code=m[0].replace(/^<script[^>]*>/,'').replace(/<\/script>$/,'');
    try{ new vm.Script(code); }
    catch(e){
      bad++;
      // ligne de l'erreur dans le bloc
      const lm=e.stack.match(/:(\d+)/); const ln=lm?lm[1]:'?';
      const srcLine=code.split('\n')[Math.max(0,parseInt(ln||1)-1)]||'';
      out.push('  ✗ bloc script '+(i+1)+' : '+e.message+' (ligne '+ln+' du bloc) → '+JSON.stringify(srcLine.slice(0,70)));
    }
  });
  // thème-init
  const ti=h.match(/<script id="pv-theme-init">/);
  const tiBug=h.includes(BUG), tiOk=h.includes(FIX);
  const theme = !ti? 'clair seul (pas de theme-init)' : (tiBug? '🐞 BUG fermeture ); manquante (bouton 🌙 mort)' : (tiOk? 'OK' : 'à vérifier'));
  // design 2027
  const has2027 = /#714B67/.test(h);
  const tokens=(h.match(/:root\{/g)||[]).length;
  const dark=(h.match(/html\.dark\{/g)||[]).length;
  const data=(h.split('__DATA__').length-1);
  const stat = bad? '✗' : '✓';
  if(bad)nbad++;else nok++;
  console.log(stat,path.basename(f),'| scripts:',ms.length,'| theme:',theme,'| design 2027:',has2027?'oui':'non','| :root:',tokens,'| html.dark:',dark,data?'| __DATA__:'+data:'','|',h.length,'o');
  out.forEach(o=>console.log(o));
});
console.log('=== PV-CHECK : '+nok+' saines, '+nbad+' avec erreurs ===');
