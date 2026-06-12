#!/usr/bin/env bash
# auto-sync.sh — Hook "Stop" du kit Lodekit.
# À la fin de chaque tour : (1) commit propre des modifs restantes,
# (2) push sur la branche de PRODUCTION détectée automatiquement (jamais codée
# en dur : parfois main, parfois master), (3) rappel du lien live.
#
# Règles d'or :
#   - On ne pousse QUE s'il y a des commits en avance ET qu'aucune étape n'a
#     échoué avant. Jamais de --force. En cas de refus (conflit/réseau), rien
#     n'est écrasé : les commits restent en local.
#   - Le hook ne fait jamais échouer le tour : il sort toujours en code 0 et
#     communique via un `systemMessage` JSON sur stdout.
#   - Identité des commits : auteur ET committer = loangm, email masqué
#     (adresse noreply GitHub). Jamais l'identifiant de modèle dans un commit.

set -uo pipefail

# --- Identité Git (préférence Loan) -----------------------------------------
GIT_NAME="loangm"
GIT_EMAIL="loangm@users.noreply.github.com"

# --- Helpers de sortie ------------------------------------------------------
emit() { jq -n --arg m "$1" '{systemMessage: $m, suppressOutput: true}' 2>/dev/null \
         || printf '{"systemMessage":"%s","suppressOutput":true}\n' "$1"; exit 0; }
quiet() { printf '{"suppressOutput": true}\n'; exit 0; }

# Lit DEPLOY_URL depuis .claude/kit.config (écrit par /setup), sinon vide.
deploy_url() {
  [ -f .claude/kit.config ] || return 0
  sed -n 's/^DEPLOY_URL=//p' .claude/kit.config | head -n1 | tr -d '"'
}
# Tableau de bord Vercel du projet (3e lien), lu depuis kit.config.
vercel_url() {
  [ -f .claude/kit.config ] || return 0
  sed -n 's/^VERCEL_URL=//p' .claude/kit.config | head -n1 | tr -d '"'
}
# Permet de forcer la branche de déploiement via kit.config (sinon auto-détection).
forced_branch() {
  [ -f .claude/kit.config ] || return 0
  sed -n 's/^DEPLOY_BRANCH=//p' .claude/kit.config | head -n1 | tr -d '"'
}
# URL GitHub du repo. Override possible via REPO_URL dans kit.config ; sinon déduite
# du remote — y compris en session cloud où l'URL passe par un proxy
# (`.../git/owner/repo`) : on prend les deux derniers segments du chemin.
repo_url() {
  if [ -f .claude/kit.config ]; then
    local r; r="$(sed -n 's/^REPO_URL=//p' .claude/kit.config | head -n1 | tr -d '"')"
    [ -n "$r" ] && { printf '%s' "$r"; return 0; }
  fi
  local u slug
  u="$(git remote get-url origin 2>/dev/null)" || return 0
  [ -n "$u" ] || return 0
  slug="$(printf '%s' "$u" | sed -E 's#\.git$##; s#^.*[/:]([^/]+/[^/]+)$#\1#')"
  [ -n "$slug" ] && printf 'https://github.com/%s' "$slug"
}

# --- Contexte dépôt ---------------------------------------------------------
REPO_DIR="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || true)}"
[ -n "$REPO_DIR" ] && cd "$REPO_DIR" 2>/dev/null || quiet
git rev-parse --git-dir >/dev/null 2>&1 || quiet   # pas un dépôt git -> rien

URL="$(deploy_url)"
REPO="$(repo_url)"
VERC="$(vercel_url)"
# Les trois liens (repo GitHub, dashboard Vercel, live), une seule fois en fin de message.
LINK_MSG=""
[ -n "$REPO" ] && LINK_MSG="${LINK_MSG}
🔗 $REPO"
[ -n "$VERC" ] && LINK_MSG="${LINK_MSG}
🔗 $VERC"
[ -n "$URL" ]  && LINK_MSG="${LINK_MSG}
🔗 $URL"

# --- Détection de la branche de PRODUCTION ----------------------------------
TARGET_BRANCH="$(forced_branch)"
if [ -z "$TARGET_BRANCH" ]; then
  TARGET_BRANCH="$(git remote show origin 2>/dev/null | sed -n '/HEAD branch/s/.*: //p')"
fi
# Replis : branche courante, puis main, puis master.
[ -z "$TARGET_BRANCH" ] && TARGET_BRANCH="$(git branch --show-current 2>/dev/null)"
[ -z "$TARGET_BRANCH" ] && TARGET_BRANCH="main"

# --- 1) Commit propre des modifs restantes (JAMAIS le kit .claude/) ---------
git config user.name  "$GIT_NAME"  2>/dev/null || true
git config user.email "$GIT_EMAIL" 2>/dev/null || true
# On ne sauvegarde QUE le code applicatif : .claude/ (kit, skills, hooks,
# MEMOIRE) n'est JAMAIS commité ni poussé sur la branche de prod.
git add -A -- ':(exclude).claude' 2>/dev/null || true
if ! git diff --cached --quiet 2>/dev/null; then
  STAMP="$(date '+%Y-%m-%d %H:%M:%S')"
  if ! git commit -m "chore(auto-sync): sauvegarde automatique ($STAMP)" >/dev/null 2>&1; then
    emit "auto-sync : échec du commit, aucun push.${LINK_MSG}"
  fi
fi

# --- 2) Push UNIQUEMENT s'il y a des commits en avance ----------------------
if git rev-parse --verify "origin/$TARGET_BRANCH" >/dev/null 2>&1; then
  AHEAD="$(git rev-list --count "origin/$TARGET_BRANCH..HEAD" 2>/dev/null || echo 0)"
else
  AHEAD="$(git rev-list --count HEAD 2>/dev/null || echo 0)"
fi

if [ "${AHEAD:-0}" -eq 0 ]; then
  [ -n "$LINK_MSG" ] && emit "auto-sync : rien à pousser.${LINK_MSG}"
  quiet
fi

if git push origin "HEAD:$TARGET_BRANCH" >/dev/null 2>&1; then
  emit "auto-sync : $AHEAD commit(s) poussé(s) sur '$TARGET_BRANCH'. Vercel redéploie (~1-2 min).${LINK_MSG}"
else
  emit "auto-sync : push vers '$TARGET_BRANCH' refusé (conflit/réseau). Commits gardés en local, rien d'écrasé.${LINK_MSG}"
fi
