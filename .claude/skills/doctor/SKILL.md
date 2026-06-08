---
name: doctor
description: "Diagnostic complet et générique d'un dépôt (tout projet). Déclencheur : l'utilisateur tape \"doctor\" ou \"/doctor\". Déroule : (0) SCAN & ANALYSE ; un GATE SÉCURITÉ (racine git = home ? secrets/.env suivis ?) ; (1) CHASSE AUX ERREURS dans l'ordre coût croissant — code, contexte, cohérence, données (gratuits) puis affichage (coûteux, demandé seulement si ça vaut le coup) ; (2) BILAN DE SANTÉ (git, structure, poids, index graphify, données dérivées synchro, CLAUDE.md utile, besoin d'un skill pour réduire vitesse/coût en tokens) ; (3) REMÉDIATION AUTO (applique ET committe les correctifs sûrs et additifs : crée le CLAUDE.md manquant, ignore les résidus OS / artefacts régénérables, commit scopé sans push ; demande avant tout correctif destructif ou coûteux). S'auto-adapte à la stack. Si un skill doctor PROJET existe, il a priorité."
---

# /doctor — Diagnostic d'un dépôt (générique)

But : un diagnostic **rapide, à faible coût en tokens**, suivi d'une **remédiation automatique des correctifs sûrs**.
Préférer `git ls-files`, `grep`, `du`, `wc`, les linters/compilateurs du projet et l'index (graphify)
**plutôt que lire de gros fichiers**. Lire un fichier en entier seulement si une erreur précise l'exige.

> Si le repo fournit son propre skill `doctor` (`.claude/skills/doctor/`), suivre celui-là d'abord.

---

## PHASE 0 — Scan & analyse (toujours commencer ici)
Comprendre le terrain avant de juger.
```bash
git rev-parse --show-toplevel 2>/dev/null || echo "PAS un repo git"
git ls-files | sed 's#/.*##' | sort | uniq -c | sort -rn | head -15        # répartition par dossier
git ls-files | grep -oE '\.[a-z0-9]+$' | sort | uniq -c | sort -rn | head   # langages/extensions
git ls-files | grep -iE 'package\.json|requirements\.txt|pyproject|go\.mod|Cargo\.toml|composer\.json|index\.html|Makefile' # stack & entrées
du -sh . --exclude=.git 2>/dev/null
```
- Si **graphify** présent : `graphify query "architecture et points d'entrée"` (sous-graphe ≪ lecture brute).
- Si **CLAUDE.md/AGENTS.md** présent : le lire en premier (carte du repo). Sinon, déduire la stack du scan.
- En sortir : type de projet, stack, points d'entrée, fichiers de données. **Ne pas tout lire** — cibler.

---

## GATE SÉCURITÉ — juste après le scan, AVANT tout le reste
Deux vérifs quasi gratuites mais critiques. En cas de ❌ : **alerter tout de suite** et demander
quoi faire avant de poursuivre (ne pas committer, ne pas continuer à l'aveugle).
```bash
git rev-parse --show-toplevel 2>/dev/null | grep -qiE '/(Users|home)/[^/]+/?$' && echo "❌ RACINE GIT = HOME (tout le dossier perso est exposé)"
git ls-files | grep -iE '(^|/)\.env($|\.)' && echo "❌ .env suivi par git"
grep -rIlE '(API_KEY|SECRET|TOKEN|PASSWORD|PRIVATE_KEY)\s*[:=]\s*[^\s]' --include='*.env*' --include='*.json' --include='*.yml' --include='*.yaml' . 2>/dev/null | head   # secrets en clair
```

---

## PHASE 1 — Chasse aux erreurs
**Ordre par coût croissant.** D'abord les checks GRATUITS (A, C, D, E : `grep`/parse/compilation).
L'affichage (B) est COÛTEUX → en dernier et **seulement si ça vaut le coup** (voir B).

### A. Erreurs de code (syntaxe, build, types, lint) — gratuit
```bash
node --check fichier.js 2>&1                  # syntaxe d'un fichier JS
[ -f package.json ] && npm run -s lint 2>&1; npm run -s build 2>&1; npx -y tsc --noEmit 2>&1
git ls-files '*.py' | xargs -r python -m py_compile 2>&1
command -v ruff >/dev/null && ruff check . 2>&1
# Autres : go vet ./... | cargo check | php -l
git grep -nE 'TODO|FIXME|XXX|HACK|console\.log\(|debugger;|print\(' -- . | head -30   # restes de debug
git grep -nE '<<<<<<<|>>>>>>>|=======' -- . | head                                     # marqueurs de merge non résolus
```

### C. Erreurs de contexte (références cassées, chemins) — gratuit
```bash
git grep -nE '\.\./[^ "'\'')]+' -- . | head            # chemins relatifs : vérifier qu'ils existent
```
- README/CLAUDE.md ne doivent pas référencer des fichiers/scripts **supprimés ou déplacés**.
- (secrets / `.env` → déjà couverts par le **Gate sécurité**.)

### D. Erreurs de cohérence — gratuit
- **Chiffres affichés vs réalité** : un libellé « N éléments » doit correspondre au compte réel des données.
- **Définitions en double / conflit** : même clé, id, route, variable déclarée deux fois.
- **Doc vs code** : CLAUDE.md/README à jour (chemins, commandes, structure) ?
```bash
git grep -hoE 'id="[^"]+"' -- '*.html' | sort | uniq -d                      # id HTML dupliqués
git grep -hoE '"name":"[^"]+"' -- '*.json' | sort | uniq -d | head           # noms dupliqués en data
```

### E. Erreurs de données — gratuit
```bash
git ls-files '*.json' | while read f; do node -e "require('./$f')" 2>/dev/null || echo "JSON invalide: $f"; done
```
- **Schéma régulier** : mêmes champs partout ? valeurs hors-énum, vides, doublons d'id ?
- **Intégrité référentielle** : chaque clé/relation pointe vers un enregistrement existant.
- **Drift données dérivées** : si un générateur existe (`build-db.js`, `scripts/generate*`, `npm run build:data`), le relancer puis `git diff --stat` sur la sortie → un diff = source désynchronisée.

### B. Erreurs d'affichage / rendu — COÛTEUX, sur demande
Check gratuit (toujours faisable, sans servir) :
```bash
git grep -oE '(href|src)="[^"]+"' -- '*.html' | grep -vE 'https?:|//|#|mailto:' | sort -u | head -40   # assets internes → vérifier qu'ils existent
```
Le test de rendu réel (servir + preview) coûte du temps/des tokens. **Le lancer uniquement si :**
1. le projet a une **UI** (HTML/JS front, framework web), **ET**
2. on a **demandé à l'utilisateur** — poser la question : *« Veux-tu que je vérifie aussi l'affichage (servir l'app + ouvrir la preview, lire console + réseau) ? Sinon je m'arrête aux checks statiques. »* → ne continuer que si **oui**.

Si oui : `python -m http.server 4599` (statique) ou le script `dev`, puis preview →
`console_logs (error)` + `network` (404 d'assets) ; vérifier liens cassés, polices/images manquantes,
débordement horizontal mobile, contraste, focus.

---

## PHASE 2 — Bilan de santé du dépôt
1. **Git** — arbre propre ? commits cohérents ? `show-toplevel` = projet (pas le home) ?
2. **Structure** — racine lisible ? pas de fichiers morts/doublons/résidus OS ?
3. **Poids** — gros fichiers régénérables versionnés inutilement ?
4. **Index** — graphify (si présent) à jour vs le code ?
5. **Données dérivées** — fichiers générés synchro avec la source ?
6. **Ergonomie agent** — CLAUDE.md/AGENTS.md présent, à jour, avec carte + règles d'économie de tokens ?
7. **Tokens / skills** — un skill ou un index ferait-il gagner lectures/temps ?
```bash
git status -s | wc -l | xargs echo "non commités:"; git rev-list --count HEAD 2>/dev/null | xargs echo "commits:"
git rev-parse --show-toplevel 2>/dev/null | grep -qiE '/(Users|home)/[^/]+/?$' && echo "⚠️ RACINE = HOME (risque de fuite)"
git ls-files | xargs ls -l 2>/dev/null | sort -k5 -n | tail -8                 # plus gros fichiers suivis
git ls-files | grep -iE 'desktop\.ini|Thumbs\.db|\.DS_Store|__pycache__|\.pyc$|node_modules/|/(dist|build|out|coverage)/|\.map$|graph\.html$'
[ -f graphify-out/graph.json ] && node -e "const fs=require('fs');const g=fs.statSync('graphify-out/graph.json').mtimeMs;let n=0;require('child_process').execSync('git ls-files \"*.js\" \"*.ts\" \"*.py\" \"*.go\" \"*.rs\" 2>/dev/null').toString().trim().split('\n').filter(Boolean).forEach(f=>{try{n=Math.max(n,fs.statSync(f).mtimeMs)}catch(e){}});console.log('graphe >= code:', g>=n)"
ls CLAUDE.md AGENTS.md 2>/dev/null || echo "⚠️ pas de CLAUDE.md/AGENTS.md"
```

### Config du kit `Lodekit` (si `.claude/` présent)
Vérifs propres à l'écosystème kit loangm (ignorer si pas de `.claude/`) :
```bash
test -f .claude/settings.json && (jq -e . .claude/settings.json >/dev/null 2>&1 && echo "settings.json valide ✅" || echo "settings.json INVALIDE ❌")
test -f .claude/kit.config && echo "kit.config ✅ (DEPLOY_URL=$(sed -n 's/^DEPLOY_URL=//p' .claude/kit.config))" || echo "kit.config absent (lancer /setup si déploiement prévu)"
test -f .claude/hooks/auto-sync.sh && echo "hook auto-sync présent" || echo "hook auto-sync non installé"
for s in setup depot doctor deploy graphify ui-ux-pro-max; do test -d .claude/skills/$s && echo "skill /$s ✅" || echo "skill /$s absent"; done
# graphify rentable seulement sur gros repo (>= 15 fichiers de code) ; sinon le CLAUDE.md suffit.
CODE=$(git ls-files 2>/dev/null | grep -ciE '\.(js|ts|tsx|jsx|py|go|rs|java|rb|c|h|cpp|cs|kt|swift|php|vue|svelte|html|css)$'); echo "fichiers de code : $CODE"
```
> ⚠️ **Préférence loangm** : `CLAUDE.md`/`AGENTS.md` sont utiles **en local** mais
> ne doivent **JAMAIS** partir sur GitHub. Quand la Phase 3 en crée un → l'ajouter
> au `.gitignore` et **ne pas le committer** pour dépôt (idem `.claude/`, skills).

---

## PHASE 3 — Remédiation automatique
Après le bilan, **applique tout de suite les correctifs SÛRS** (additifs, réversibles, non destructifs), puis
re-vérifie et **committe ces correctifs** dans un commit dédié et scopé (voir étape 5). Ne **jamais** `push`,
ne **jamais** `git add -A`/`-u`, et ne **jamais** toucher au code source ni à l'historique git sans accord.

### A appliquer AUTOMATIQUEMENT (sans demander)
1. **`CLAUDE.md` manquant** (et pas d'`AGENTS.md`) → le **créer** à partir du scan Phase 0. Contenu attendu :
   - 1 phrase : type de projet + stack + comment lancer.
   - Tableau « Carte du dépôt » (chemins clés → rôle), déduit du scan.
   - Section « Où regarder (économie de tokens) » : pointer le(s) fichier(s) de **données**, l'**index graphify**
     (`graphify-out/GRAPH_REPORT.md`) pour l'archi, et l'endroit du **design/config** — avec la consigne
     « lire le fichier ciblé plutôt que tout relire ».
   - Section « Conventions & pièges » : ce qui surprend un agent (ex. code généré/injecté absent des sources,
     clés `localStorage`, variables d'env, étapes de build).
2. **Résidus OS suivis** (`.DS_Store`, `Thumbs.db`, `desktop.ini`, `__pycache__`, `*.pyc`) → ajouter au
   `.gitignore` **et** `git rm --cached` (réversible, ne supprime pas le fichier de travail).
3. **Artefact régénérable lourd versionné** (convention graphify : `graphify-out/graph.html`, `graphify-out/cache/`,
   et `dist/ build/ out/ coverage/ *.map` > ~100 Ko) → ajouter au `.gitignore` (+ `git rm --cached` si déjà suivi).
   Garder `graph.json` + `GRAPH_REPORT.md`. Si déjà ignoré → ne rien faire.
4. **`.gitignore` absent** alors que le projet en a besoin (a un `.git`) → créer un `.gitignore` minimal adapté à la stack.
5. **Committer les correctifs ci-dessus** — uniquement les fichiers touchés en 1–4, jamais `git add -A`.
   Stager nommément (`git add CLAUDE.md .gitignore …` ; les `git rm --cached` sont déjà stagés) puis un commit dédié,
   p.ex. message `chore(doctor): remédiation auto (CLAUDE.md, .gitignore)`. **Ne pas `push`.** Si rien n'a été
   corrigé (repo déjà sain), ne pas créer de commit vide. Si des changements **non liés** traînent dans le working
   tree, ne committer **que** les fichiers de remédiation (staging nommé) et le signaler.

Crée/complète les fichiers avec les outils d'édition, exécute les `git rm --cached`/`.gitignore`, **re-teste**
le point concerné (ex. `ls CLAUDE.md`, `git status -s`), puis **committe** (étape 5).

### A NE PAS faire seul — proposer et ATTENDRE l'accord
- Tout ce qui vient du **Gate sécurité** : `.env`/secret suivi (`git rm --cached` + **rotation de clé**),
  **racine git = home** (`git init` dédié). Risque trop élevé → confirmation obligatoire.
- **Modifier du code source** pour corriger un bug (marqueur de merge, réf cassée, incohérence chiffres↔données) :
  proposer le correctif précis, ne l'appliquer qu'avec l'accord (un « fix » peut être faux).
- **`graphify update --force`** (coûte des tokens), tout **`push`**, et tout **commit autre** que la remédiation
  scopée de l'étape 5 (correctifs de code, fichiers non liés) : proposer, ne pas lancer d'office.
- **Données dérivées désynchronisées** : montrer le `git diff`, demander avant de committer la version régénérée.

> Règle d'or : *auto-fix = additif & réversible ; on demande dès que c'est destructif, coûteux, ou potentiellement faux.*

---

## Règles de verdict
- **Racine git = home** → ❌ rouge : repo dédié (`git init` dans le projet) ; jamais `git add -A` depuis le home.
- **Secret/.env suivi** → ❌ rouge : `git rm --cached` + `.gitignore` + rotation de la clé.
- **Marqueur de merge / JSON invalide / build cassé** → ❌ bloquant, à corriger en priorité.
- **Incohérence chiffres↔données, ref cassée, doc périmée** → ⚠️ à corriger.
- **graphe périmé** → `graphify update . --force` (les `*.md`/`*.html` ignorés ne déclenchent pas de reindex : normal).
- **données dérivées désynchronisées** → committer la version régénérée.
- **artefact régénérable lourd versionné** (>~100 Ko : `dist/`, `build/`, `*.map`, et surtout `graphify-out/graph.html` + `graphify-out/cache/`) → proposer de le gitignorer. Convention graphify : **garder `graph.json` + `GRAPH_REPORT.md`** (utiles à l'agent), **ignorer `graph.html` + `cache/`** (régénérés par `graphify update`). S'il est **déjà gitignoré → ✅, ne pas le signaler**.
- **résidus OS/caches suivis** → **auto-fix Phase 3** : `git rm --cached` + `.gitignore`.
- **pas de CLAUDE.md utile** → **auto-fix Phase 3** : le créer (carte + ancres + « lire le fichier de données plutôt que tout relire »).
- **skills** : n'en proposer un QUE s'il réduit réellement lectures/tokens (proposer, ne pas créer d'office).

## Format de réponse
1. **Scan** : 2-3 lignes (type de projet, stack, points d'entrée).
2. **Gate sécurité** : si ❌, le signaler en premier, en gras.
3. **Erreurs** : tableau `Famille | ✅/⚠️/❌ | constat (fichier:ligne) + correctif`. Ordre A, C, D, E ; **B en dernier** — affiché « non testé (affichage non demandé) » si l'utilisateur a décliné.
4. **Santé** : tableau `Axe | ✅/⚠️/❌ | détail` pour les 7 axes.
5. **Remédiation auto** : liste courte de ce qui a été **corrigé automatiquement** (Phase 3) — ✅ par item.
6. **≤ 5 actions** restantes nécessitant un accord (destructif/coûteux/code), par priorité.
Rester concis : ne pas recracher de gros extraits ; pointer `fichier:ligne`. Les correctifs sûrs sont
**appliqués ET commités** (Phase 3, commit scopé, jamais de `push`) ; tout le reste est **proposé** et attend l'accord.
