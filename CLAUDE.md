# CLAUDE.md — TheNeoWorld

Consignes permanentes pour Claude Code sur ce dépôt. Lu automatiquement à chaque
session (y compris les sessions cloud depuis l'iPhone).

> 📋 Généré par le skill `/setup` du kit **Lodekit** (projet existant scanné).
> Garder ce fichier court et à jour : c'est la **carte** qui évite de tout
> relire (économie de tokens).

---

## 🌍 Déploiement & langue
- **Nom** : casse exacte = **`TheNeoWorld`** (en prose, titres, UI). Le dépôt et
  les URL restent en **minuscules sans tiret** : `theneoworld` (→ repo
  `loangm/theneoworld`, live `theneoworld.vercel.app`).
- **Langue** : répondre, commenter et écrire l'interface en **français**.
- **Production** : https://theneoworld.vercel.app — hébergé sur **Vercel**,
  redéployé automatiquement à chaque push sur la branche de prod.
- **Stack** : site **statique vanilla** (HTML/CSS/JS inline, **aucun build**,
  aucune dépendance). Vercel sert le dossier tel quel.

## 🔗 À la fin de CHAQUE réponse
Toujours redonner, en fin de réponse, **deux liens** (texte simple, une ligne
chacun) pour ouverture immédiate sur Safari/iPhone — **adaptés à CE projet** :

🔗 https://github.com/loangm/theneoworld
🔗 https://theneoworld.vercel.app

*(Un hook `Stop` les réaffiche aussi automatiquement, en filet de sécurité.)*

## 🔁 Workflow Git OBLIGATOIRE (à chaque modif de code)
1. `git add` + `git commit` — message clair en **français**, format
   `type(scope): description` (ex. `fix(theme): corrige le contraste en dark`).
2. **Push direct sur la branche de PRODUCTION** = la branche par défaut du repo.
   - ⚠️ Ne JAMAIS supposer le nom : détecter (ici c'est **`main`**) :
     ```bash
     BRANCH=$(git remote show origin | sed -n '/HEAD branch/s/.*: //p')
     git push -u origin "HEAD:$BRANCH"
     ```
   - Échec réseau : réessayer (backoff 2s/4s/8s/16s). Rejet non-fast-forward :
     `git fetch` → `git rebase origin/$BRANCH` → repousser. Jamais de `--force`.
3. **Pas de Pull Request** — merge direct, sauf demande explicite.
4. Vercel redéploie tout seul ; visible sous ~1-2 min sur la prod.

> ⚙️ Session cloud sur une branche dédiée (`claude/...`) : le push direct sur la
> branche de prod est explicitement autorisé pour ce repo.

## ✍️ Identité des commits
- Auteur **et** committer = **`loangm <loangm@users.noreply.github.com>`**.
- Régler en début de session :
  ```bash
  git config user.name  "loangm"
  git config user.email "loangm@users.noreply.github.com"
  ```
- Ne **jamais** écrire l'identifiant de modèle dans un commit/PR/commentaire.

## 🏗️ Architecture du projet
Carte « fonctionnalité → fichier » (point d'entrée = `launch.html`) :

| Fichier | Rôle |
|---|---|
| `launch.html` | **Point d'entrée** — choix de l'expérience. `vercel.json` redirige `/` → `/launch.html`. |
| `index.html` | Le site complet : sélecteur de **4 thèmes** + **données inline** (modèles, outils, vocabulaire IA). Gros fichier (~100 Ko) : utiliser **Grep** + Read `offset`/`limit`. |
| `theme/gallery.html` | Galerie de présentation des 4 thèmes. |
| `theme/previews/*.jpg` | Aperçus images des thèmes (`deco`, `or`, `slate`, `terminal`). |
| `vercel.json` | Config Vercel : redirection `/` → `/launch.html`. |
| `README.md` | Présentation + lancement local (`python -m http.server`). |

## ⚡ Efficacité & économie de tokens
1. **S'appuyer sur ce `CLAUDE.md`** (carte) plutôt que de scanner tout le repo.
2. `index.html` est volumineux : **Grep** sur une ancre connue puis Read avec
   `offset`/`limit`. Ne pas le lire d'un bloc.
3. Repo petit (3 fichiers de code) : pas besoin de graphify, le CLAUDE.md suffit.
4. **`/compact`** quand la conversation s'allonge.

## 🎨 UI / design
- Pour concevoir/revoir une UI : skill **ui-ux-pro-max** (`--design-system`
  d'abord, puis recherches ciblées).
- Le site a **4 thèmes** : tester les changements visuels sur **chaque thème**.
- Pas d'emoji comme icône (SVG : Heroicons/Lucide/Simple-icons) ; `cursor-pointer`
  sur tout élément cliquable ; transitions 150-300ms ; respecter `prefers-reduced-motion`.

## 🔐 Sécurité / dette technique
- Ne **jamais** committer de secret. Variables sensibles → **env Vercel**.
- `.claude/`, `CLAUDE.md`, `kit.config` sont **gitignorés** (outillage local).
- Site 100 % statique sans back-end : pas de secret côté code aujourd'hui.

---
*Préférences globales gérées par le kit Lodekit. Pièges spécifiques au projet à
documenter ci-dessus au fil de l'eau.*
