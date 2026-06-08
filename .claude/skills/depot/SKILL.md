---
name: depot
description: Déposer un projet sur GitHub proprement et d'un coup — nouveau dépôt privé par défaut, UN seul commit, un seul auteur (JAMAIS de co-auteur Claude), sans node_modules ni build régénérable. Déclencher quand l'utilisateur dit "dépose ce projet sur github", "mets-le sur mon github", "nouveau repo", "publie le projet", "/depot", ou veut versionner/publier un projet pas encore (ou mal) sur GitHub. Différent de /deploy (qui pousse des modifs sur un repo DÉJÀ en ligne).
---

# Skill : /depot — Déposer un projet sur GitHub (propre, 1 commit)

Publier un projet sur GitHub **en un seul commit propre**, **au seul nom de
l'utilisateur**, prêt à l'emploi. Réponds en **français**.

> 🎯 Objectif type : « repo **privé**, **1 seul commit**, **1 seul auteur**,
> **propre**, vite fait ». Vise ça par défaut, sans tergiverser.

## ⭐ Préférences loangm (apprises — prioritaires sur tout le reste)
- **Visibilité GitHub : PRIVÉ par défaut pour TOUS les projets** — ne **plus
  poser la question** ; créer en `--private` d'office. **Public** uniquement si
  l'utilisateur le demande **explicitement**.
- **Message de commit** : format **`NomProjet - courte description`** — tiret
  simple `-`, nom de projet en **casse normale**, **court** (2-3 mots de
  description max). Ex. `Dapoly - Analyse Polymarket`, `Legiforce - Boutique
  streetwear`. (Remplace tout autre format de titre.)
- **Reconfirmer le message de commit AVANT CHAQUE dépôt** : toujours proposer le
  message exact et obtenir l'accord (l'utilisateur l'ajuste souvent, et le veut
  **court**). Ne jamais committer sans cette reconfirmation.
- **Zéro artefact d'agent — SUPPRIMÉ aussi de la machine** : jamais de
  `CLAUDE.md`, `AGENTS.md`, `.claude/`, fichiers de skill dans le repo. Préférence
  loangm : **les SUPPRIMER physiquement du dossier AVANT le dépôt**
  (`rm -rf CLAUDE.md AGENTS.md .claude`) — pas seulement les gitignorer. Garder
  quand même ces entrées dans `.gitignore` en filet ; avant tout push,
  `git ls-files` et **retirer** tout artefact qui aurait fui (`git rm` +
  `commit --amend` + force-push pour rester à **1 commit propre**).
- **graphify-out/ : toujours EXCLU du dépôt ET SUPPRIMÉ de la machine** (sortie
  régénérable). Le gitignorer **et** `rm -rf graphify-out` en local. Re-lançable
  via `/graphify` au besoin.
- **Le superflu, on le SUPPRIME aussi SUR LA MACHINE** (pas seulement gitignore).
  Legacy/`archive/`, prototypes, graphes générés, données runtime régénérables :
  les **supprimer physiquement** (`rm -rf`) pour épurer le dossier au strict
  essentiel — pas seulement les sortir du dépôt. **Y compris les artefacts
  d'agent** `CLAUDE.md` / `.claude/` (cf. puce ci-dessus). Au doute → demander.
- **Récaps de livraison générés par l'IA : SUPPRIMER d'office, sans demander.**
  Les bilans pondus par un agent en fin de génération (`RESUME_*.txt`,
  `LIVRAISON*`, `GUIDE_COMPLET.txt`, `CHECKLIST*`… non lus par le code) sont
  **inutiles au fonctionnement**, **redondants avec le README** et souvent
  **factuellement faux** (ils listent des fichiers qui n'existent pas dans le
  projet). Décision **autonome** : `rm` le fichier (machine **et** dépôt) — ne pas
  se contenter de le gitignorer, et **ne pas faire trancher l'utilisateur** pour
  une évidence pareille. Au doute seulement (contenu réellement unique/utile) → demander.
- **Fichier source dont le NOM contient « claude » : le RENOMMER (nom neutre),
  d'office.** Un fichier applicatif légitime mais nommé `claude-*` (ex.
  `claude-vision.js`) ne doit pas porter ce nom dans le repo. **Le renommer vers
  un nom neutre & descriptif** (ex. `vision-analyzer.js`), **surtout s'il est
  important pour le projet**, et **ajuster toutes les références** (imports,
  `package.json` scripts, README, arbo) — `git mv` + édits, puis vérifier qu'il ne
  reste **aucune** référence à l'ancien nom et qu'aucun fichier nommé « claude » ne
  subsiste. Décision **autonome** (ne pas faire trancher l'utilisateur). Les usages
  **internes** de l'API Anthropic/Claude dans le code restent légitimes (vraie API).
- **Strict essentiel au déploiement** : ne versionner que ce que la cible
  sert/utilise (statique Vercel : `*.html` + `assets/` + `vercel.json` +
  `robots.txt`/`sitemap.xml`) **+** `README`, `.gitignore`, `.gitattributes`.
  **Questionner tout fichier de confort** non nécessaire au deploy (ex.
  `.editorconfig` → à retirer si l'utilisateur n'utilise aucun IDE).
- **Check avant push (sacré)** : présenter le récap exact de ce qui part +
  obtenir un **GO explicite** avant tout push **et** tout force-push.
- **README à jour & cohérent** : tableau des pages complet + arborescence
  détaillée, aucune référence morte.
- **Liens en fin de réponse — GitHub AU-DESSUS du live, MÊME projet** : après un
  dépôt (et dans toute réponse de suivi sur le projet), terminer par le **lien du
  repo GitHub** puis le **tableau de bord Vercel**, puis le **lien live** (Vercel).
  ⚠️ Les **trois liens doivent concerner LE MÊME projet** : un seul et même
  `nom_du_projet` dans les trois URL — jamais le GitHub d'un projet et le live d'un
  autre. Forme exacte (GitHub, puis dashboard, puis live) :
  ```
  🔗 https://github.com/loangm/nom_du_projet
  🔗 https://vercel.com/loangm/nom_du_projet
  🔗 https://nom_du_projet.vercel.app
  ```
- **Apprentissage continu (workflow imposé par loangm)** : dès qu'une **nouvelle
  méthode dev** est détectée — 1) **vérifier d'abord si elle n'est pas DÉJÀ
  présente sur Lodekit EN LIGNE** (`gh api repos/loangm/Lodekit/contents/…` +
  `grep`) ; 2) si **nouvelle** → l'**enregistrer sur Lodekit ET sur la machine
  locale** (`~/.claude/skills/…`). **La synchro de la machine locale est TOUJOURS
  un OUI implicite — ne PAS demander** (préférence explicite loangm). 3) Annoncer
  ce qui a été ajouté et **vérifier que c'est bien en ligne sur Lodekit**.

## ⛔ Règles d'or — les erreurs à NE PLUS refaire
- **JAMAIS** de trailer `Co-Authored-By: Claude …` (ni aucune mention de Claude)
  dans les messages de commit. L'utilisateur ne veut **pas** voir Claude comme
  contributeur. C'est la raison n°1 qui l'a agacé.
- **VALIDATION AVANT DÉPÔT (bloquant).** Ne JAMAIS créer le repo (`gh repo
  create`) ni pousser sans un **GO explicite** de l'utilisateur. Préparer tout
  (rebrand, README, `.gitignore`…), présenter un **récap pour validation**, et
  n'exécuter le dépôt qu'**après son accord**. Erreur déjà commise : dépôt fait
  « tout seul » alors qu'il restait des détails à régler. En cas de doute → on
  demande, on ne dépose pas.
- **Tout préparer AVANT de committer**, puis **UN SEUL commit**. Ne pas semer
  plusieurs commits/push au fil de l'eau. S'il y a déjà plusieurs commits alors
  qu'on voulait un dépôt neuf → **squash en 1** (orphan) puis force-push.
- **Ne pas redemander la permission pour des évidences** (créer le `.gitignore`,
  retirer `node_modules`, finaliser le README). **Faire le nécessaire.**
  Regrouper les **vraies** décisions en **une seule** série de questions au début.
- **`build/` et `dist/` : NE PAS ignorer aveuglément.** N'ignorer un `build`/`dist`
  que si c'est l'output **régénérable du projet** (sources + outil de build
  présents : `package.json` avec script build, `src/`…). Si c'est une
  **distribution précompilée livrée avec une dépendance** (aucune source dans
  l'arbre — ex. en FiveM `ox_lib/web/build`, `oxmysql/dist`), elle est **requise
  au fonctionnement** → la **versionner**. ⚠️ Erreur déjà commise : `build/` mis
  dans le `.gitignore` a exclu des distributions livrées précompilées et **cassé
  les ressources**. Au doute : pas de `web/src`/`package.json` à côté = vendored
  = on garde.
- **Titre de commit épuré** : décrire le projet. Pas de remplissage (« prêt pour
  Vercel », etc.) dans le titre — au besoin dans le corps.
- **JAMAIS créer/poser un fichier d'agent dans un projet — même comme pense-bête.**
  Ne pas ajouter de `CLAUDE.md`/`AGENTS.md`/`.claude/` « pour noter un rappel »
  dans un dossier destiné au dépôt : c'est exactement l'artefact qu'on bannit, et
  il risquerait de fuiter dans le repo. Un rappel projet se note **ailleurs** (hors
  du dossier) ou se garde en tête. ⚠️ Erreur déjà commise : avoir créé un
  `CLAUDE.md` de rappel dans un projet à déposer.
- **Rester dans le SCOPE du projet/session en cours.** Ne pas aller modifier un
  **autre** projet depuis la session courante. Si une action vise un autre dossier,
  le **dire** et laisser l'utilisateur ouvrir la session adéquate — ne rien écrire
  ailleurs sans demande explicite. ⚠️ Erreur déjà commise : bricoler un projet B
  pendant une session ouverte sur le projet A.

## Étape 0 — Sécurité (toujours)
`git rev-parse --show-toplevel` : la racine git doit être **le dossier du
projet**, PAS le home (`C:\Users\User`). Le home est un dépôt git parasite.
- Si la racine est le home : faire `git init` **dans** le projet.
- **Correction à la racine** (préférable) : si le `.git` du home est **vide**
  (`git -C ~ log --oneline` → « no commits », `git -C ~ remote -v` → vide),
  proposer de le **supprimer** (`rm -rf "$HOME/.git"`) — rien n'est perdu, et ça
  évite que **tous** les futurs projets du Bureau soient piégés dans ce dépôt
  parasite. Demander confirmation avant la suppression.

## Étape 1 — Nouveau repo ou existant ? (vérifier AVANT tout)
Déterminer le scénario et router :
```bash
git rev-parse --is-inside-work-tree 2>/dev/null   # déjà un repo git ?
git log --oneline -1 2>/dev/null                    # des commits ?
git remote -v                                        # un remote déjà branché ?
gh repo view <user>/<nom> --json name,isEmpty,visibility 2>/dev/null  # existe sur GitHub ?
```
- **Aucun `.git` / pas de commit / pas de remote / repo GitHub inexistant** →
  **dépôt NEUF** : dérouler tout le skill.
- **Repo GitHub existe mais VIDE** → brancher le remote + push (étape 4).
- **Repo GitHub existe AVEC du contenu** → **s'arrêter et demander** : ne rien
  écraser ; proposer (push sur une branche, autre nom, ou confirmation d'écrasement).
- **Déjà versionné avec plusieurs commits mais l'utilisateur veut « 1 commit
  propre »** → squash (étape 5).

## Étape 2 — Questions de finalisation (les poser EN UNE FOIS, au début)
Un seul lot de questions, puis on exécute sans re-questionner sur des détails :
1. **Nom du repo** (défaut : nom du dossier).
2. **README** : créer / mettre à jour ? avec quoi (présentation, lancement,
   comptes de démo, variables d'env) ?
3. **Un seul commit** (défaut : oui) + **message** souhaité.

**Visibilité : ne PAS demander.** **Privé** d'office pour tous les projets ;
public seulement sur demande explicite de l'utilisateur.

## Étape 3 — Préparer (AVANT le moindre commit)
- **`.gitignore` D'ABORD** (avant tout `git add`) : `node_modules/`, `.env`
  (+ `**/`), logs, caches, **données runtime générées par l'app** (DB locale de
  dev, dumps, sessions, données joueurs…), fichiers OS. **Garder** `.env.example`.
  Pour `build/`/`dist/` → cf. règle d'or : n'ignorer que le build **régénérable
  du projet**, **jamais** une distribution **vendored** requise.
  ⚠️ **Ne JAMAIS gitignorer un fichier nécessaire au build/au runtime de la cible** :
  ex. `package.json` quand `"type":"module"` est requis par les sources ESM (`import`)
  ou qu'il est référencé par le `buildCommand`. Erreur déjà vue : `package.json`
  mis dans le `.gitignore` alors que `node build.js` (ESM) en dépend.
- **`.gitattributes`** : `* text=auto eol=lf` (+ `*.png *.ico … binary`) pour
  éviter les warnings CRLF sous Windows. En cas d'assets spécifiques (ex. modèles
  streamés FiveM `*.ytd *.yft *.rpf`…), les marquer `binary`.
- **Supprimer les artefacts régénérables DU PROJET** : `node_modules`, et un
  `build`/`dist` **régénérable** (sources présentes). **Ne pas toucher** aux
  `build`/`dist` **vendored** (livrés par une dépendance, non régénérables).
  Données runtime (DB/logs/cache générés par l'app) : hors dépôt ; proposer de
  les **supprimer en local** si l'utilisateur veut « repartir propre ».
- **Finaliser le README et les docs MAINTENANT** (pas dans un commit séparé après).
  Vérifier que la doc colle au code réel (endpoints, identifiants démo…).
- **Filet anti-secret — LISTE *et* CODE.**
  - **(1) La liste qui part** : `git add -n .` puis relire — aucun `.env` réel,
    aucun `node_modules`, aucune clé. (Les `build`/`dist` **vendored** requis sont
    normaux ; ne s'inquiéter que d'un build **régénérable** du projet qui aurait fui.)
  - **(2) Le code source** : **grep** les secrets **en dur**, surtout les
    **fallbacks** `process.env.X || '<valeur en dur>'` (clé API, hash de mot de
    passe, JWT secret). Les **retirer** (ne garder que `process.env.X`) et
    documenter la variable dans `.env.example`/README. ⚠️ Erreur déjà vue : un
    `PASSWORD_HASH` (= hash du mot de passe, **aussi** clé de signature HMAC) laissé
    en fallback en clair dans `api/*.js`. Après retrait, **rappeler à l'utilisateur**
    de définir la variable côté hébergeur (Vercel) sinon l'app casse.

## Étape 4 — Identité + commit unique + push
1. Identité Git (idempotent) :
   ```bash
   git config user.name  "loangm"
   git config user.email "loangm@users.noreply.github.com"
   ```
2. `git init` si nécessaire (dans le projet — cf. étape 0).
3. `git add -A` puis **UN seul commit**, **sans trailer Claude**, titre épuré :
   ```bash
   git commit -m "<titre clair, sans remplissage>"
   ```
   **Concis** : décrire le projet en quelques mots, sans qualificatifs superflus
   ni détails de stack dans le titre (ex. écrire `serveur FiveM GTA V RP` plutôt
   que `serveur FiveM GTA V RolePlay (FR/QC)`).
4. `git branch -M main` — **sauf** si le projet documente une autre branche par
   défaut (ex. `master` dans son `CLAUDE.md`) : respecter cette convention.
5. **`gh` requis.** S'il manque :
   `winget install --id GitHub.cli -e --accept-source-agreements --accept-package-agreements`
   puis demander à l'utilisateur de lancer **lui-même** `gh auth login`
   (interactif → impossible à automatiser). Vérifier ensuite `gh auth status`.
   (Sous Windows, `gh` peut ne pas être dans le PATH du shell : utiliser
   `C:\Program Files\GitHub CLI\gh.exe`, et exporter ce dossier dans le PATH
   avant un `git push` pour que le credential helper `gh` fonctionne.)
   ⚠️ **Helper `manager` parasite (Windows)** : si `git push` échoue en
   « Repository not found » alors que `gh api`/`gh repo view` voient le repo,
   c'est le credential helper Windows `manager` (config système) qui renvoie une
   mauvaise identité **avant** celui de `gh`. Réflexe : **`gh repo create … --push`**
   (il gère l'auth lui-même). Pour un push manuel, neutraliser `manager` le temps
   de la commande :
   `git -c credential.helper= -c credential.helper='!gh auth git-credential' push …`.
   Ne **jamais** mettre le token dans l'URL ni en `extraheader` (bloqué + fuite de
   credential). Note : juste après une création/suppression, GitHub peut renvoyer
   des **404 transitoires** (le repo « clignote » entre visible et introuvable) —
   confirmer l'état réel via `gh repo list`, puis réessayer.
6. Créer + pousser selon le scénario (étape 1) :
   - **neuf** : `gh repo create <nom> --private --source=. --remote=origin --push`
   - **repo vide existant** : `git remote add origin <url>` puis `git push -u origin main`

## Étape 5 — Squash en 1 commit (si plusieurs commits mais on en veut 1)
```bash
git checkout --orphan _clean && git add -A && git commit -m "<titre épuré>"
git branch -D main && git branch -m main
git push --force origin main      # CONFIRMER avant tout force-push
```

## Étape 6 — Vérifier (et l'annoncer)
- `gh api repos/<user>/<nom>/commits --jq 'length'` → doit valoir **1**.
- Auteur = l'utilisateur ; **aucun** `Co-Authored-By` dans les messages
  (`gh api repos/<user>/<nom>/commits --jq '.[].commit.message' | grep -i co-authored`).
- Aucun `node_modules` suivi : `git ls-files | grep -E 'node_modules'` doit être
  vide. (Les `build`/`dist` **vendored** requis peuvent légitimement être suivis ;
  vérifier seulement qu'aucun build **régénérable du projet** n'a fui.)
- Visibilité **privée**. **Terminer la réponse par les trois liens** (ordre imposé
  par loangm) — repo GitHub, puis tableau de bord Vercel, puis live. ⚠️ **Même
  `nom_du_projet` dans les trois URL** (un seul projet, jamais deux différents) :
  ```
  🔗 https://github.com/loangm/nom_du_projet
  🔗 https://vercel.com/loangm/nom_du_projet
  🔗 https://nom_du_projet.vercel.app
  ```

## Après le dépôt
Pour héberger : Vercel (puis utiliser **/deploy** pour les pushs suivants).
Penser aux **variables d'environnement** côté hébergeur (ex. `JWT_SECRET`).
