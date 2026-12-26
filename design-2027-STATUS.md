# Design 2027 index — OK

- AVANT : {"REVUES":1711,"RECO":229,"PEDI":21,"ALGOS":20,"MONTHS":null} | taille 3163421
- ancres design : ✓ watercolor→aurore, h1 serif (générique)
- ancres non trouvées (informationnelles) : tokens clair (0 match), typo (0 match), héro (0 match), pv-skin header neutralisé (0 match), pv-skin halos neutralisés (0 match), tokens sombre (pv-skin) (0 match), .chip.on (absent ou déjà ok), .vtgl button.on (absent ou déjà ok), .mchip.on (absent ou déjà ok), .tab.on (absent ou déjà ok), h1 serif (variante mrg) (0 match), sub (variante mw) (0 match), sub (générique) (0 match), tokens sombre (famille A simple)
- DIAG :root : ":root{\n    --bg:#f4f6f9; --card:#ffffff; --ink:#16213a; --muted:#5b6478; --line:#e3e8f0;\n    --accent:#714B67; --accent2:#0b3f66;\n    --n1:#047857; --n2:#2563eb; --n3:#d97706; --n4:#7c3aed; --n5:#64748b;\n    --compl:#c2410c; --med:#714B67; --vac:#0f766e; --ale:#b91c1c;\n    --off:#334155; --eco:#9d174d; --ali:#4d7c0f;\n  }"
- DIAG body-font : "body{font-family:\"Segoe UI\", system-ui, -apple-system, sans-serif; background:var(--bg); color:var(--ink); line-height:1.55; padding-bottom:60px; -webkit-font-smoothing:antialiased}"
- DIAG header-1 : "header{background:linear-gradient(135deg,var(--accent),var(--accent2)); color:#fff; padding:26px 20px 20px}"
- DIAG html.dark : "html.dark{\n  --bg:#0a1120; --card:#101a30; --ink:#e7eefb; --muted:#95a5c2; --line:#22334f;\n  --accent:#53c1f5; --accent2:#8bd4fc;\n  --n1:#3ddc97; --n2:#6aa9fa; --n3:#fbbf24; --n4:#b39dfa; --n5:#93a6c4;\n  --compl:#fb9a4c; --med:#53c1f5; --vac:#33d6c3; --ale:#fb7185;\n  --off:#bcc9de; --eco:#f58ec2; --ali:#b5e06a;\n}"
- DIAG header h1 : "header h1{font-family:var(--serif);font-size:2.05rem;font-weight:500;letter-spacing:-.005em;color:var(--encre)}"
- pv-check : ✓ index-2027-candidate.html | scripts: 2 | theme: OK | design 2027: oui | :root: 1 | html.dark: 2  | 3158189 o
- APRÈS : {"REVUES":1711,"RECO":229,"PEDI":21,"ALGOS":20,"MONTHS":null} | taille 3158189
