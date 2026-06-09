# 📚 MEMOIRE de Lodekit — leçons accumulées

Journal **daté** des leçons, pièges et préférences appris sur le terrain (tous
projets confondus). **À lire en début de session.** Alimenté par le skill
`/apprendre` (classe l'info → commit + push sur Lodekit). Une ligne par leçon,
la **plus récente en haut**.

> Format : `AAAA-MM-JJ — [domaine] leçon courte (→ où c'est appliqué)`
> Règle d'hygiène : quand une leçon devient une **règle stable**, la déplacer
> dans le skill / le template concerné et la **retirer d'ici** (garder court).

## Leçons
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
