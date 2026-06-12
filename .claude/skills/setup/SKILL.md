---
name: setup
description: Initialise et adapte un projet au kit Lodekit. Scanne le dépôt et s'y adapte (stack, branche de prod, config de déploiement), puis génère un CLAUDE.md sur-mesure et .claude/kit.config. Pour un projet NEUF, mène d'abord un mini-entretien (objectif, évolution future, contraintes) puis propose les stacks classées de la meilleure à la pire pour ce cas précis. À déclencher quand l'utilisateur dit "setup", "/setup", "configure le projet", "initialise le projet", "adapte le kit", "nouveau projet", ou juste après avoir installé le kit dans un repo.
---

# Skill : /setup — Adapter le kit Lodekit au projet

Objectif : rendre n'importe quel dépôt immédiatement exploitable avec les
préférences de Loan, en **scannant le repo et en s'y adaptant** (pas de stack
imposée). Sortie : un `CLAUDE.md` de projet sur-mesure + `.claude/kit.config`
rempli + identité Git réglée. Réponds en **français**.

## Étape 0 — Identité Git (toujours, au début)
```bash
git config user.name  "loangm"
git config user.email "loangm@users.noreply.github.com"
```

## Étape 1 — Le dépôt est-il NEUF ou EXISTANT ?
```bash
# "Vide/neuf" = pas de code applicatif (que des fichiers de config/.git/.claude).
git ls-files | grep -vE '^(\.|README|LICENSE|\.claude/|\.git)' | head
```
- S'il y a déjà du code applicatif → **branche EXISTANT** (étape 2A).
- Sinon → **branche NEUF** (étape 2B).

---

## Étape 2A — Projet EXISTANT : scanner et s'adapter
Détecter sans tout relire (économie de tokens) :

1. **Stack & build**
   - `package.json` ? → lire `scripts` (build/dev/test), `dependencies` (React/Next/Vue/Svelte/Astro…).
   - `index.html` à la racine sans bundler ? → **statique vanilla**.
   - `requirements.txt`/`pyproject.toml` → Python ; `*.lua`/`fxmanifest.lua` → FiveM ; etc.
2. **Branche de production** (jamais codée en dur) :
   ```bash
   git remote show origin 2>/dev/null | sed -n '/HEAD branch/s/.*: //p'
   ```
3. **Déploiement** : présence de `vercel.json`, `netlify.toml`, `.github/workflows/`.
4. **graphify — conseil automatique** : mesurer la taille du repo et conseiller.
   ```bash
   CODE=$(git ls-files | grep -ciE '\.(js|ts|tsx|jsx|py|go|rs|java|rb|c|h|cpp|hpp|cc|cs|kt|swift|php|scala|lua|vue|svelte|html|css)$')
   ```
   - **≥ 15 fichiers de code** → conseiller d'indexer : « Ce repo est assez gros
     ($CODE fichiers), indexer avec `graphify .` fera gagner des tokens sur les
     prochaines sessions. » (Si `graphify` n'est pas installé, le préciser : à
     installer pour en profiter ; sinon le hook reste désactivé, zéro impact.)
   - **< 15 fichiers** → ne PAS conseiller : « Projet petit, le `CLAUDE.md` (carte)
     suffit ; indexer ne vaudrait pas le coût en tokens. »
5. **Carte « fonctionnalité → fichier »** : repérer les fichiers clés (données,
   point d'entrée, styles) pour les inscrire dans le CLAUDE.md.

Puis aller à l'**étape 3** (génération du CLAUDE.md) avec ces infos réelles.

---

## Étape 2B — Projet NEUF : entretien AVANT de proposer une stack
⚠️ Ne PAS proposer de stack tout de suite. D'abord **comprendre le besoin et
l'évolution dans le temps** pour anticiper. Poser (via une question claire) :

1. **Quel est le projet exactement ?** (vitrine, e-commerce, app web, dashboard,
   outil perso, landing, blog, jeu…)
2. **Comment va-t-il évoluer ?** (restera simple/statique ? aura un back-end,
   des comptes utilisateurs, une base de données, des paiements, du temps réel ?
   trafic attendu ? besoin de SEO ? mobile/desktop ?)
3. **Contraintes** : délai, budget, hébergeur imposé, intégrations externes.

**Ensuite seulement**, proposer les stacks **classées de la MEILLEURE à la PIRE
pour ce cas précis**, avec une justification courte par option, par ex. :

> 1. ✅ **Meilleure** : … (pourquoi elle colle au besoin + à l'évolution prévue)
> 2. 👍 Correcte : … (compromis)
> 3. 🟡 Possible : … (limite)
> 4. ❌ À éviter ici : … (pourquoi inadaptée)

Repères de décision (anticipation) :
- **Reste statique / SEO / vitrine / landing** → HTML/CSS/JS vanilla (zéro build,
  déploie tel quel sur Vercel) ; **+ Tailwind** si beaucoup de style à produire vite.
- **App interactive riche, routing, SSR, SEO + dynamique** → Next.js (ou Vue/Svelte
  selon préférence) — n'introduire un framework QUE si l'évolution le justifie.
- **Besoin de comptes/DB/paiements** → prévoir back-end (fonctions serverless
  Vercel) + base (ex. Postgres/Supabase) ; le dire dès le choix de stack.
- Toujours préférer la solution **la plus simple qui couvre l'évolution prévue**
  (économie de tokens et de maintenance).

Laisser l'utilisateur trancher, puis scaffolder le squelette minimal de la stack
choisie, et aller à l'**étape 3**.

> Pour le design (palette, typo, style, structure de page) : enchaîner avec le
> skill **ui-ux-pro-max** (`--design-system`) une fois la stack choisie.

---

## Étape 3 — Générer le CLAUDE.md du projet (depuis le template)
- Lire `CLAUDE.template.md` (à la racine du kit) et le **copier en `CLAUDE.md`**
  à la racine du projet en remplaçant les placeholders avec les infos réelles
  collectées (nom, stack, hébergeur, URL, branche, carte des fichiers, pièges).
- **`{{REPO_URL}}`** = `https://github.com/<owner>/<repo>`. Déduire `<owner>/<repo>`
  du remote — **même en session cloud** où l'URL passe par un proxy
  (`.../git/owner/repo`) : prendre les **deux derniers segments** du chemin.
  Ex. : `git remote get-url origin | sed -E 's#\.git$##; s#^.*[/:]([^/]+/[^/]+)$#\1#'`.
  🔡 **Forcer en minuscules** le lien de fin (ajouter `| tr A-Z a-z`) : aucun lien
  de fin de réponse ne doit contenir de majuscule (`.../Logenda` → `.../logenda`).
  Les URLs GitHub sont insensibles à la casse, donc la minuscule marche toujours.
- **`{{VERCEL_PROJECT_URL}}`** = `https://vercel.com/<team>/<projet>` (tableau de
  bord Vercel). Confirmer le `<team>` (souvent `loangm`) et le nom du projet Vercel.
  🔤 **Nom de projet Vercel SANS TIRET** : nom du repo en minuscules, sans tiret ni
  séparateur (`PauseManger` → `pausemanger` → live `https://pausemanger.vercel.app`,
  dashboard `https://vercel.com/loangm/pausemanger`). Ne pas reprendre un nom
  auto-suggéré par Vercel s'il ajoute des tirets.
- Ne garder que les sections pertinentes (ne pas inventer de contenu).

## Étape 3bis — `.gitignore` : adapté au projet + kit versionné
**a) Créer un `.gitignore` adapté s'il manque (ou le compléter).** Beaucoup de repos
n'en ont pas → risque de committer `node_modules/`, des builds, des secrets. Mettre
les règles **utiles à la stack détectée**, et rien d'inutile :
- Toujours : `node_modules/`, `.env`, `.env.local`, `.env.*.local`, logs (`*.log`).
- Selon la stack : sortie de build régénérable (`build/`, `dist/`, `.next/`, `out/`,
  `.svelte-kit/`, `__pycache__/`, `target/`…). Ne PAS en mettre pour une stack absente.
- Kit (fichiers locaux) : `.claude/kit.config`, `.claude/settings.local.json`,
  `graphify-out/`.
- OS/éditeur : `.DS_Store`.
> ✂️ **Élaguer** : retirer d'un `.gitignore` existant les règles **inutiles** (entrées
> mortes qui ne correspondent à rien dans le repo) pour le garder court et lisible.

**b) NE PAS masquer le kit (piège fréquent).** Si le `.gitignore` ignore `.claude/`
ou `CLAUDE.md`, le kit n'est jamais poussé → installation inutile. **Retirer** toute
règle qui masque `.claude`, `.claude/`, `CLAUDE.md`.
- Vérifier : `git check-ignore .claude/settings.json CLAUDE.md` ne renvoie **rien**
  (le kit passe), alors que `git check-ignore .claude/kit.config` renvoie bien le
  chemin (fichier local ignoré).

## Étape 4 — Écrire `.claude/kit.config`
```bash
mkdir -p .claude
cat > .claude/kit.config <<EOF
DEPLOY_URL=${DEPLOY_URL:-https://nomduprojet.vercel.app}
VERCEL_URL=${VERCEL_URL:-https://vercel.com/loangm/nomduprojet}
# DEPLOY_BRANCH=   # laisser vide => auto-détection
EOF
```
- Demander/confirmer l'URL Vercel de prod (sert au rappel du lien live).

## Étape 5 — Déploiement Vercel (selon complexité)
- **Mécanisme par défaut = intégration Git Vercel** : le repo doit être **importé
  une fois** dans Vercel (vercel.com/new → Import → choisir le repo → Deploy).
  Ensuite chaque push sur la branche de prod **redéploie tout seul**. Si l'équipe
  Vercel ne contient pas encore le projet, **guider cet import unique**.
- 🌐 **Lien public (IMPORTANT — à régler vite)** : Vercel active souvent la
  **Deployment Protection** (*Vercel Authentication*) par défaut → le lien live
  renvoie **401/403** à tout visiteur non connecté, alors que le kit sert justement
  à **partager le lien** (iPhone/Safari). Après le 1er déploiement, **vérifier que le
  live est public** (doit renvoyer **200**, pas 401/403) :
  - **local** → `curl -I <DEPLOY_URL>` ;
  - **cloud** (curl bloqué par l'allowlist) → MCP Vercel **`web_fetch_vercel_url`**
    (⚠️ peut contourner la protection → pour l'accès anonyme, confirmer en **onglet privé**).
  Si protégé → Vercel → projet → **Settings → Deployment Protection** → désactiver
  **Vercel Authentication** (au moins en *Production*). À vérifier pour **chaque projet**.
- ⚠️ **En session cloud, ne PAS tenter le CLI Vercel** (`vercel deploy`) :
  `api.vercel.com` est hors de la liste blanche réseau de la session → la commande
  échoue (`Host not in allowlist`). Le déploiement passe donc par l'intégration Git
  (ci-dessus), ou par une session dont la politique réseau autorise Vercel.
- **Projet statique simple** : rien d'autre à configurer (Vercel sert le dossier).
- **Projet avec build / variables d'env / dépendances** : prévenir qu'il faudra,
  côté Vercel/GitHub, régler **Build Command**, **Output Directory**, **Install
  Command** et les **Environment Variables**. Proposer un `vercel.json` adapté
  et lister les variables d'env à créer (sans jamais committer de secret).
- **Adapter le `vercel.json` au type de repo — UNIQUEMENT si le repo le réclame** :
  - **CRA (Create React App)** → variable d'env **`CI=false`** (sinon un *warning*
    ESLint fait échouer le build).
  - **Backend seul** (Express, Fastify, Koa, FastAPI…) → préréglage *framework*
    backend Vercel ; exporter l'app (ou `app.listen(process.env.PORT)`).
  - **Monorepo front + back** (plusieurs dossiers déployables, chacun son
    `package.json`/manifeste) → préréglage **Services** : `experimentalServices`
    dans `vercel.json`, **chaque service déclare `framework` OU `entrypoint`**, et le
    `routePrefix` est **retiré** avant d'atteindre le service. Détails + exemple
    complet : [`references/vercel-services.md`](references/vercel-services.md).

## Étape 5bis — Favicon NET (tuile Vercel + onglet)
Pour que l'**icône du projet dans le dashboard Vercel** ET le **favicon d'onglet**
soient nets (pas flous/pixelisés), déclarer une **icône PNG haute résolution dans
le `<head>`** de `index.html` — **pas seulement** dans `manifest.json` :
```html
<link rel="icon" type="image/png" sizes="192x192" href="%PUBLIC_URL%/logo192.png" />
<link rel="icon" type="image/png" sizes="512x512" href="%PUBLIC_URL%/logo512.png" />
```
- **Pourquoi** : Vercel (et les navigateurs) choisissent cette balise PNG haute
  résolution. Sans elle, ils retombent sur le `favicon-32.png` (32px) ou rasterisent
  le `favicon.svg` en petit → **icône agrandie = floue** sur la tuile Retina.
- ⚠️ Le **`favicon.ico` n'est PAS décisif** : un `.ico` minuscule (16/32px) donne
  quand même une tuile nette **si** le `<link rel=icon>` 192px est présent. Inutile
  de gonfler le `.ico` en multi-résolution pour régler un flou de tuile.
- **Diagnostic** (projet net vs flou) : comparer les balises `<link rel=icon>` via
  `curl -s https://<projet>.vercel.app/ | grep -i 'rel="[^"]*icon'`.
- **Tuile encore floue après le fix** : cache côté Vercel — ajouter un cache-buster
  `?v=2` sur les `href` force une re-capture au prochain déploiement.

## Étape 6 — Récap
Présenter en français : stack retenue, branche de prod, URL, fichiers clés,
ce qui reste à faire côté Vercel/GitHub. Terminer par le lien live si connu.

## Règles
- Réponses en **français**.
- **Auto-détection de la branche** de prod, jamais codée en dur.
- Identité Git : `loangm <loangm@users.noreply.github.com>`.
- Ne jamais committer de secret ; les variables sensibles → env Vercel.
- Pas de stack par défaut : on s'adapte au repo / au besoin exprimé.
