---
name: deploy
description: Déployer en live les modifications de code (commit puis push direct sur la branche de production détectée — parfois main, parfois master — sans Pull Request). Vercel redéploie automatiquement. À déclencher quand l'utilisateur dit "déploie", "mets en ligne", "pousse", "/deploy", ou après une modif à montrer en live. (Le hook Stop auto-sync fait déjà ce travail en filet de sécurité ; ce skill est le déclenchement manuel propre.)
---

# Skill : /deploy — Mettre le projet en live

Envoyer les modifications sur la prod en une fois. L'hébergeur (**Vercel** par
défaut) redéploie automatiquement à chaque push sur la **branche par défaut du
repo**. Réponds en **français**.

> ⚠️ Le nom de la branche de prod n'est PAS fixe : **parfois `main`, parfois
> `master`**. Toujours la **détecter**, jamais la coder en dur.

## Étapes
1. **Identité Git** (idempotent) :
   ```bash
   git config user.name  "loangm"
   git config user.email "loangm@users.noreply.github.com"
   ```
2. **Y a-t-il quelque chose à déployer ?** `git status` ; si rien, le dire et s'arrêter.
3. **Détecter la branche de prod** :
   ```bash
   BRANCH=$(git remote show origin | sed -n '/HEAD branch/s/.*: //p')
   echo "Branche de déploiement : $BRANCH"
   ```
4. **Garde-fou build** (si la stack a un build, ex. `package.json` avec script `build`) :
   - `npm run build` pour attraper les erreurs AVANT de casser la prod.
   - Si le build échoue : NE PAS pousser, montrer l'erreur, proposer de corriger.
5. **Commit propre** — `git add -A` puis
   `git commit -m "<message clair en français, format type(scope): description>"`.
6. **Push direct sur la branche de prod** — `git push origin "HEAD:$BRANCH"`.
   - Échec réseau : réessayer (backoff 2s/4s/8s/16s).
   - Rejet non-fast-forward : `git fetch` → `git rebase origin/$BRANCH` → repousser.
   - ⚠️ Jamais de `--force`. Jamais de Pull Request (sauf demande explicite).
7. **Confirmer** — push passé, Vercel redéploie (~1-2 min). **Terminer la réponse
   par les trois liens** (ordre imposé par loangm) : **repo GitHub**
   (`git remote get-url origin`), puis **tableau de bord Vercel** (`VERCEL_URL` de
   `.claude/kit.config`), puis **live** (`DEPLOY_URL`). ⚠️ Les **trois concernent
   LE MÊME projet** — même `nom_du_projet` partout. **Une seule fois, tout en bas
   de la réponse — jamais répétés ailleurs** :
   ```
   🔗 https://github.com/loangm/nom_du_projet
   🔗 https://vercel.com/loangm/nom_du_projet
   🔗 https://nom_du_projet.vercel.app
   ```

## Règles
- Toujours la **branche détectée** (jamais codée en dur), jamais de PR.
- Messages de commit en **français**, format `type(scope): description`.
- Ne jamais committer de secret.
- **Déploiement = push Git** (intégration Vercel). Le projet doit être **importé
  une fois** dans Vercel pour que le push déclenche le redeploy. **Ne PAS utiliser
  le CLI Vercel en session cloud** : `api.vercel.com` est hors liste blanche réseau
  → échec (`Host not in allowlist`).
- **Monorepo / multi-service** (front+back déployés ensemble) → config Vercel
  `experimentalServices` (chaque service déclare `framework` ou `entrypoint`,
  `routePrefix` retiré). Détails : `skills/setup/references/vercel-services.md`.
- ⚠️ **Prod non promue (piège du même-SHA)** : en session cloud le commit est
  d'abord poussé sur la branche dédiée (`claude/...`) → Vercel la build en
  **preview**. Si la branche de prod (`main`) reçoit ensuite **exactement la même
  SHA**, Vercel **déduplique** et ne crée **PAS** de déploiement
  `target=production` → le **live garde l'ancienne version** alors que `main` est
  pourtant à jour (`git ls-remote origin main` correct mais HTML servi = ancien).
  - **Toujours vérifier après push** via le MCP Vercel **`list_deployments`** :
    il doit exister un déploiement **`target=production` READY sur la NOUVELLE SHA**.
  - Sinon → **forcer une SHA neuve sur `main` uniquement** :
    `git commit --allow-empty -m "chore(deploy): force prod"` puis
    `git push origin HEAD:main` (ne PAS la repousser aussi sur la branche dédiée,
    sinon re-déduplication).
- 🌐 **Live public (à régler vite)** : après déploiement, vérifier que le lien
  renvoie **200** à un visiteur non connecté, pas `401/403`.
  - **Session locale** : `curl -I <DEPLOY_URL>`.
  - **Session cloud** : `curl` est bloqué (allowlist) → utiliser le **MCP Vercel
    `web_fetch_vercel_url`** sur l'URL live. ⚠️ Ce MCP peut **contourner** la
    Deployment Protection (il a l'accès du compte) : un 200 prouve que le site
    **sert**, mais pour confirmer l'accès **anonyme**, ouvrir le live dans un
    **onglet privé / navigateur déconnecté**.
  - Si protégé → désactiver la **Deployment Protection / Vercel Authentication**
    (Settings → Deployment Protection), sinon le lien partagé est inutilisable.
