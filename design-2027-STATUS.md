# Design 2027 index — OK

- AVANT : {"REVUES":1711,"RECO":229,"PEDI":21,"ALGOS":20,"MONTHS":null} | taille 3158189
- ancres design : ✓ tokens sombre (famille B), watercolor→aurore, h1 serif (générique)
- ancres non trouvées (informationnelles) : tokens clair (famille B) (0 match), tokens clair (famille A) (0 match), tokens sombre (famille A simple), typo (famille B) (2 match), typo (famille A) (0 match), .chip.on (absent ou déjà ok), .vtgl button.on (absent ou déjà ok), .mchip.on (absent ou déjà ok), .tab.on (absent ou déjà ok), h1 serif (variante mrg) (0 match), sub (variante mw) (0 match), sub (générique) (0 match), tokens sombre (famille A simple)
- DIAG :root : ":root{\n    --bg:#f4f6f9; --card:#ffffff; --ink:#16213a; --muted:#5b6478; --line:#e3e8f0;\n    --accent:#714B67; --accent2:#0b3f66;\n    --n1:#047857; --n2:#2563eb; --n3:#d97706; --n4:#7c3aed; --n5:#64748b;\n    --compl:#c2410c; --med:#714B67; --vac:#0f766e; --ale:#b91c1c;\n    --off:#334155; --eco:#9d174d; --ali:#4d7c0f;\n  }"
- DIAG body-font : "body{font-family:\"Segoe UI\", system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--ink); line-height:1.55; padding-bottom:60px; -webkit-font-smoothing:antialiased}"
- DIAG header-1 : "header{background:linear-gradient(135deg,var(--accent),var(--accent2)); color:#fff; padding:26px 20px 20px}"
- DIAG html.dark : "html.dark{\\n  --bg:#1A1318; --card:#221A23; --ink:#EFE9EC; --muted:#988D9E; --line:#342837;\\n  --accent:#B99AAE; --accent2:#8F6A82;\\n  --n1:#6FCF97; --n2:#6D97B5; --n3:#E3C089; --n4:#9B8CC4; --n5:#988D9E;\\n  --compl:#E3C089; --med:#B99AAE; --vac:#5BC0BB; --ale:#F2A9B6;\\n  --off:#C4B8C7; --eco:#C99AAE; --ali:#7FBF9A;\\n}"
- DIAG header h1 : "header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--encre)}"
- DIAG .hwrap : ".hwrap{max-width:1060px; margin:0 auto}"
- DIAG .tag : "header .tag{opacity:.92; font-size:.95rem; margin-top:4px}"
- DIAG .meta : ".meta{display:flex; flex-wrap:wrap; gap:14px; margin-top:12px; font-size:.82rem}"
- DIAG .tabs : ".tabs{display:flex; gap:8px; margin-top:14px; flex-wrap:wrap}"
- DIAG .tab : ".tab{background:rgba(255,255,255,.15); border:1.5px solid rgba(255,255,255,.4); color:#fff; padding:7px 14px; border-radius:9px; cursor:pointer; font-size:.9rem}"
- DIAG .tab.on : ".tab.on{background:#fff; color:var(--accent2); font-weight:700; border-color:#fff}"
- DIAG .themebtn : ".themebtn{position:absolute;top:14px;right:16px;z-index:60;width:42px;height:42px;border-radius:50%;border:1px solid rgba(255,255,255,.45);background:rgba(255,255,255,.14);color:#fff;font-size:1.1rem;cursor:pointer;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(6px);transition:transform .18s,background .18s}"
- pv-check : ✓ index-2027-candidate.html | scripts: 2 | theme: OK | design 2027: oui | :root: 1 | html.dark: 2  | 3158243 o
- APRÈS : {"REVUES":1711,"RECO":229,"PEDI":21,"ALGOS":20,"MONTHS":null} | taille 3158243
