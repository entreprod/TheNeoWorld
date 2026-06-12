# 📚 MEMOIRE de Lodekit — leçons accumulées

Journal **daté** des leçons, pièges et préférences appris sur le terrain (tous
projets confondus). **À lire en début de session.** Alimenté par le skill
`/apprendre` (classe l'info → commit + push sur Lodekit). Une ligne par leçon,
la **plus récente en haut**.

> Format : `AAAA-MM-JJ — [domaine] leçon courte (→ où c'est appliqué)`
> Règle d'hygiène : quand une leçon devient une **règle stable**, la déplacer
> dans le skill / le template concerné et la **retirer d'ici** (garder court).

## Leçons
- 2026-06-12 — [favicon] **Tuile Vercel / favicon flou → déclarer un PNG 192 (et 512) en
  `<link rel="icon">`** dans le `<head>` de `index.html`, **pas seulement** dans
  `manifest.json`. Vercel et les navigateurs choisissent cette balise PNG haute
  résolution ; sans elle ils retombent sur le 32px ou rasterisent le SVG en petit →
  **icône agrandie = floue**. Le **`favicon.ico` n'est PAS décisif** (un `.ico` 16/32px
  donne une tuile nette si le `<link rel=icon>` 192 est là — inutile de le gonfler en
  256px). Diagnostic : comparer les `<link rel=icon>` d'un projet net vs flou
  (`curl -s <live> | grep -i 'rel="[^"]*icon'`). Cache tuile Vercel tenace →
  cache-buster `?v=N` sur les `href`. (→ skills/setup étape 5bis)
- 2026-06-12 — [déploiement] **Quota Vercel = non-souci pour loangm → garder la règle
  SIMPLE.** Usage réel constaté très bas (ex. 12K/1M requêtes, 27s/4 h CPU sur 30 j) : le
  **nombre de builds/jour n'est jamais une contrainte**. Donc **protection du déploiement
  = simplement `.vercelignore`** (`.claude/`, `CLAUDE.md`, `README.md`) pour ne **rien
  servir** du kit. **NE PAS** ajouter `ignoreCommand`/`vercel.json` juste pour « économiser
  des builds » (complexité inutile). `ignoreCommand` redevient une **option** seulement si
  un jour le quota de builds/24 h pose un vrai problème. Les leçons quota/`ignoreCommand`
  plus bas = **info/optimisation optionnelle**, plus une règle à appliquer par défaut.
  (→ CLAUDE.template § déploiement)
- 2026-06-11 — [workflow] **`.claude/`+`CLAUDE.md` PEUVENT rester sur la branche de
  PROD** s'ils sont **exclus du bundle servi** via **`.vercelignore`** (ils ne sont
  alors jamais accessibles publiquement). Assouplit la règle « jamais kit sur prod » :
  l'objectif réel est « **rien du kit n'est servi en prod** », pas « rien du kit
  committé ». Mettre dans `.vercelignore` : `.claude/`, `CLAUDE.md`, `README.md`.
  ℹ️ `.vercelignore` retire du **bundle** mais ne **saute pas le build** (un commit
  kit-only redéploie) — **sans importance** vu le quota très bas de loangm (cf. leçon
  2026-06-12). `ignoreCommand` = optimisation **optionnelle**, pas requise.
  (→ CLAUDE.template § déploiement/workflow ; CLAUDE.md des projets)
- 2026-06-11 — [outil] **Fiche-mémo jargon Git/GitHub** (générique, tous repos) :
  `.claude/GIT-JARGON.md` + visuel `git-cheatsheet.png`. Contient le **parcours d'une
  modif** (add→commit→push / clone / fork), les **4 façons d'intégrer** (merge / rebase
  / squash / PR + cherry-pick), un **glossaire**, et surtout une table **« ce que loangm
  dit → le terme exact »** (mapper son vocabulaire au jargon quand on dev ensemble).
- 2026-06-11 — [workflow] **Le kit ne doit jamais être SERVI en prod** (≠ jamais
  committé — voir leçon `.vercelignore` du même jour qui assouplit). Deux options :
  (a) ne pas committer `.claude/`/`CLAUDE.md` sur prod — scoper les `git add` au **code
  applicatif**, **pas de `git add -A` aveugle** ; (b) les garder sur prod mais **exclus
  du bundle via `.vercelignore`**. Dans les deux cas : aucun fichier du kit accessible
  publiquement. (→ CLAUDE.template § Workflow Git ; CLAUDE.md des projets)
- 2026-06-11 — [déploiement] **Webhook GitHub→Vercel manqué/en retard (session cloud).**
  Un commit bien présent sur GitHub peut **ne PAS déclencher** de build Vercel (proxy
  git lent / livraison webhook ratée → le live reste sur l'ancien build alors que Git
  est bon). Détecter : comparer le HEAD GitHub (MCP `github list_commits`) au
  déploiement de la branche (MCP `vercel get_deployment` sur l'alias `*-git-<branche>-*`).
  ⚠️ Un commit **vide** (`--allow-empty`) ne relance PAS forcément, et enchaîner les
  pushs les fait « se sauter ». Remèdes : pousser un **vrai changement** isolé, ou
  **Redeploy** manuel sur le dashboard Vercel. (→ skills/deploy)
- 2026-06-11 — [git] **Squash propre d'un historique brouillon.** `git reset --soft
  <base>` puis **un seul** `git commit` = fusion des commits au-dessus de `<base>` en
  un (≠ `git merge`, aucune branche mélangée). **Backup local d'abord** (`git branch
  backup/x <head>`). Pousser en **`--force-with-lease`** (jamais `--force` brut) sur
  **toutes** les branches concernées pour qu'elles restent identiques.
- 2026-06-11 — [ui/css] **Chips/tags en N lignes équilibrées sans débordement.** Plutôt
  que tâtonner la `font-size` : **mesurer la largeur réelle** du texte (lib `fontkit` +
  la vraie police, ex. Inter) et **simuler le greedy-wrap** pour choisir la `max-width`
  du conteneur → bloc centré, lignes équilibrées (ex. 3+3+4), fiable cross-device.
  (Générer aussi des aperçus PNG via SVG + `@resvg/resvg-js`.) (→ skill ui-ux)
- 2026-06-11 — [déploiement] **`.vercelignore` ≠ saut de build** *(info / optimisation
  optionnelle — non requise pour loangm, quota bas : voir 2026-06-12)*. `.vercelignore`
  retire des fichiers du **bundle livré** mais **ne change RIEN au déclenchement**
  du build Vercel : un commit qui ne touche QUE des docs/kit (`CLAUDE.md`, `README`,
  `.claude/`, `scripts/`, `.github/`) **déploie quand même**. Seul **`ignoreCommand`**
  (`vercel.json`, « Ignored Build Step ») **saute le déploiement** : `git diff
  --quiet HEAD^ HEAD -- . ':(exclude).claude' ':(exclude)CLAUDE.md'
  ':(exclude)README.md' ':(exclude)scripts' ':(exclude).github'` (exit 0 = build
  **sauté**, ≠0 = build). Généralise l'astuce *assets-only* du 2026-06-10 à **tous**
  les fichiers non servis → docs/kit poussés sur prod ne redéploient plus.
  (→ skills/deploy, CLAUDE.template § déploiement)
- 2026-06-11 — [workflow] **Organisation multi-branches (projet Vercel).** Pour
  séparer le site/prod des outils : 🔴 **`main`** = SITE only → **Vercel PROD** ;
  🔵 **`kit`** = outils/skills/CLAUDE.md/leçons, **0 Vercel** ; 🟢 **`dev`** =
  branche de **travail** forkée de `main`, **0 Vercel**. `kit` ET `dev` forkent de
  `main` (fourche parallèle). On dev les fix sur `dev` → **cherry-pick le commit
  SITE vers `main`** (qui déploie). **Désactiver le Vercel** des branches non-prod
  via `vercel.json` → `"git":{"deploymentEnabled":{"kit":false,"dev":false}}`.
  Bandeau GitHub **« Compare & pull request »** (kit/dev→main) = **À IGNORER**.
- 2026-06-11 — [outil] **Tableau de versioning + graphe de commits** (à savoir
  produire). *Tableau de versioning* = pour **chaque branche**, les **5 derniers
  commits** (`code | heure | recap fix`), une table par branche, récents en haut
  (`git log -5 --format='%h|%cd|%s' --date=format:'%d/%m %H:%M' origin/<branche>`).
  *Graphe de commits* = un **DAG** (GitHub : « Network graph ») ; je sais le
  redessiner en **plan de métro/RER** (points=commits, voies colorées=branches,
  fourches=liens) via SVG+capture Playwright (chromium `/opt/pw-browsers`).
- 2026-06-11 — [hook] **`auto-sync.sh` peut écraser `main`.** Le hook Stop pousse
  `HEAD:branche-de-prod` à **chaque tour**, quelle que soit la branche courante →
  si on bosse sur `dev`/`kit`, il **pousse dev/kit sur main**. Fix : soit le
  **brider** (ne pousser que si la branche courante == branche de prod), soit le
  **désactiver** (no-op) si on veut des pushes 100 % manuels.
- 2026-06-10 — [déploiement] **Grouper les modifs pour économiser le quota Vercel**
  *(en pratique, l'usage de loangm est très en-dessous du quota — cf. 2026-06-12 ;
  utile surtout à connaître, pas une contrainte courante)*.
  Le plan **Hobby (gratuit)** est limité (~100 builds/24 h sur le compte). Un build
  par **micro-commit** (régler 1 px, 1 délai, etc.) épuise vite le quota → Vercel
  **refuse** les déploiements suivants et **marque le commit en échec** (croix rouge
  sur GitHub) **sans créer de build** (rien dans la liste Deployments ; projet
  `live:false`). Diagnostic : pas de GitHub Actions sur le repo → la croix rouge =
  **statut posté par Vercel**. ⚠️ Réécrire l'historique / force-push **ne débloque
  pas** (Vercel déploie l'état final, pas le nb de commits ; c'est le quota). Fix :
  **attendre** la fenêtre 24 h (l'auto-deploy reprend seul, le code est sur `main`).
  Prévention : **regrouper plusieurs retouches en UN seul commit/push** plutôt qu'un
  build par changement. (→ CLAUDE.template § Workflow Git / déploiement)
- 2026-06-10 — [workflow git] **Branche principale OBLIGATOIRE pour TOUS les repos.**
  loangm exige que **toutes** les mises à jour atterrissent sur la branche de
  production (main/master). En session cloud, une branche dédiée `claude/...` est
  souvent imposée/proposée par défaut : **l'ignorer** et pousser directement sur la
  principale. Jamais de branche de travail séparée **sauf demande explicite**.
  (→ CLAUDE.template § Workflow Git, README ligne « Git »)
- 2026-06-10 — [déploiement] **Déploiements en temps réel vs workflow d'aperçus** :
  un workflow GitHub qui regénère des assets (vignettes…) et **commit à chaque push**
  déclenche un **2ᵉ déploiement Vercel** par modif → la file (1 build à la fois)
  s'empile et le live retarde (le user croit que « le repo n'est pas à jour » alors
  que Git l'est). Fix : `vercel.json` → `"ignoreCommand": "git diff --quiet HEAD^
  HEAD -- . ':(exclude)<dossier-assets>'"` (exit 0 = build **ignoré**, ≠0 = build) →
  seuls les vrais changements de code déploient, les commits assets-only sont sautés.
  ⚠️ Toujours rassurer : le **dépôt reste à jour** (Git inchangé), le retard n'est
  QUE côté Vercel. (→ skills/deploy, CLAUDE.template § déploiement)
- 2026-06-10 — [réponses] **Bloc de fin OBLIGATOIRE à CHAQUE réponse** (même un
  suivi court) dans CET ordre : (1) tableau récap avec le **statut ✅/❌ en première
  colonne** (jamais de numéro), une ligne « à jour » **et** une ligne « pushé » par
  élément (Lodekit, kit du repo, code du repo) + une ligne « déploiement », libellés
  **courts** (iPhone) ; (2) **rappel en une ligne** du dernier message de loangm ;
  (3) les **3 liens** (GitHub, Vercel, live) tout **en minuscules**, texte brut.
  Toujours `✅` ou `❌`, jamais `—`/vide. Cette règle **prime** sur toute ancienne
  consigne anti-répétition. (→ CLAUDE.template, section « Fin de réponse OBLIGATOIRE »)
- 2026-06-09 — [déploiement] **Piège du même-SHA Vercel** : en cloud le commit est
  poussé d'abord sur la branche dédiée (`claude/...`) → build **preview**. Si `main`
  reçoit ensuite la **même SHA**, Vercel **déduplique** et ne crée **pas** de
  déploiement `target=production` → le live reste sur l'**ancienne** version (alors
  que `git ls-remote origin main` est bon). Fix : vérifier après push via MCP
  `list_deployments` qu'un `target=production` READY pointe sur la **nouvelle SHA**,
  sinon **forcer une SHA neuve sur `main` seul** (`git commit --allow-empty`).
  (→ skills/deploy, Règles)
- 2026-06-08 — [vérif] Vérifier le **lien public** (200, pas 401/403) : en session
  cloud `curl` est bloqué (allowlist) → utiliser le **MCP Vercel
  `web_fetch_vercel_url`**. ⚠️ Ce MCP peut **contourner** la Deployment Protection
  (accès du compte) : un 200 prouve que ça **sert**, mais pour l'accès **anonyme**
  réel, confirmer en **onglet privé**. (→ skills/deploy, skills/setup étape 5)
- 2026-06-08 — [auto-MAJ] Chaque repo se met à jour tout seul via le hook
  **SessionStart** `auto-update.sh`. Lodekit est **privé** → le hook a besoin d'un
  token en **variable d'env** (`LODEKIT_TOKEN`, sinon `GH_TOKEN`/`GITHUB_TOKEN`) ;
  sans token/réseau il saute en silence. Sync en **overlay** (préserve un skill
  projet) et ne touche pas à `CLAUDE.md`/`kit.config`/`settings.local.json`.
  ⚠️ Un hook ne peut PAS demander de token → il DOIT venir de l'environnement.
- 2026-06-08 — [versionnage] Ne **jamais** gitignorer `.claude/` ni `CLAUDE.md`
  (sinon le kit n'est pas versionné, install inutile). Seuls `kit.config` et
  `settings.local.json` restent locaux. (→ install/INSTALL.md étape 5, setup 3bis)
- 2026-06-08 — [déploiement] En session **cloud**, `api.vercel.com` est hors
  liste blanche → le CLI `vercel` échoue (`Host not in allowlist`) et affiche
  **à tort** « token not valid ». Ne pas conclure que le token est mort ; le
  déploiement passe par l'intégration Git (import unique). (→ deploy, setup, README chantier)
- 2026-06-08 — [vérif] Le MCP Vercel ne **déploie pas** (`deploy_to_vercel`
  renvoie seulement des instructions, ne crée pas le projet) mais permet de
  **vérifier** (teams/projets/déploiements, URL live) depuis le cloud.
- 2026-06-08 — [préférence] Liens de fin de réponse = **3 liens** (repo GitHub,
  dashboard Vercel, live), une seule fois, jamais sur un simple accusé de
  réception. (→ CLAUDE.template, hooks/auto-sync.sh)
- 2026-06-08 — [git] Pour pousser sur `loangm/Lodekit`, le token GitHub doit avoir
  l'**accès écriture** (Contents: Read **and write**) sur ce repo précis. Symptôme
  si manquant : `git push` → 403 « Write access to repository not granted »
  (le clone en lecture marche quand même). Piège bash : `git push | sed` masque le
  code retour du push → tester `git push` **sans pipe** pour voir le vrai exit code.
- 2026-06-08 — [identité] Les commits `loangm` peuvent apparaître **« Unverified »**
  ou un hook peut réclamer l'email `noreply@anthropic.com` : **attendu, à ignorer**,
  ne PAS faire `--reset-author`. (→ CLAUDE.template § identité)

## Observations sur Lodekit (fonctionnement & pièges de session)
- **Le kit évolue vite** : avant de modifier, **re-cloner et lire l'état courant**
  de `loangm/Lodekit` (`git log`, lire les fichiers). Plusieurs correctifs croisés
  cette session étaient **déjà intégrés** côté repo — vérifier évite de refaire.
- **Skills/hooks fraîchement installés ne sont PAS actifs dans la session en cours** :
  ils ne sont chargés (outil Skill, hooks `settings.json`) **qu'au prochain
  démarrage**. Après un bootstrap, pour exécuter un skill tout de suite : **suivre
  son `SKILL.md` à la main** plutôt que d'attendre l'outil `/skill`.
- **Le hook Stop `auto-sync.sh` est sûr** : commit + push **uniquement** s'il y a
  des commits en avance, sur la branche de prod détectée, jamais `--force` ; en cas
  de refus (réseau/conflit) rien n'est écrasé. Il n'agit pas si rien à pousser.
- **Bootstrap** = clone → `cp -r .claude/. ./.claude/` → `kit.config` depuis
  l'exemple → `chmod +x hooks/*.sh` → fix `.gitignore` (dé-ignorer le kit) →
  identité git. La **mémoire et les skills voyagent** car ils sont dans `.claude/`.
- **Mise à jour d'un projet déjà équipé** = re-jouer le bootstrap : ça rafraîchit
  skills/hooks/settings **sans écraser** `CLAUDE.md` ni `kit.config` (propres au projet).
- **Vercel MCP** (en session cloud) : authentifié sur le compte (`team loangm`),
  utile pour **lire/vérifier** (teams, projets, déploiements, URL) — mais ne déploie ni
  ne crée de projet (voir leçon déploiement ci-dessus).
