#!/usr/bin/env bash
# auto-update.sh — Hook "SessionStart" du kit Lodekit.
# Au démarrage de CHAQUE session : re-synchronise le kit (skills, hooks,
# settings, mémoire) depuis loangm/Lodekit, pour que tout repo équipé soit
# toujours à jour — sans intervention manuelle.
#
# Règles d'or :
#   - Ne JAMAIS toucher aux fichiers propres au projet : `CLAUDE.md`,
#     `.claude/kit.config`, `.claude/settings.local.json` sont préservés.
#   - Lodekit est PRIVÉ : il faut un token (env `LODEKIT_TOKEN`, sinon `GH_TOKEN`
#     ou `GITHUB_TOKEN`). Sans token ni réseau → on saute EN SILENCE.
#   - Le hook ne fait jamais échouer la session : toujours exit 0.
#   - Le token ne sort jamais dans les logs ni dans le dépôt.

set -uo pipefail

# Sortie SessionStart : additionalContext (injecté dans le contexte de session).
ctx() {
  jq -n --arg c "$1" '{hookSpecificOutput:{hookEventName:"SessionStart",additionalContext:$c}}' 2>/dev/null \
    || printf '{"hookSpecificOutput":{"hookEventName":"SessionStart","additionalContext":"%s"}}\n' "$1"
  exit 0
}
quiet() { exit 0; }

# --- Contexte dépôt ---------------------------------------------------------
REPO_DIR="${CLAUDE_PROJECT_DIR:-$(git rev-parse --show-toplevel 2>/dev/null || true)}"
[ -n "$REPO_DIR" ] && cd "$REPO_DIR" 2>/dev/null || quiet
[ -d .claude ] || quiet   # kit pas installé -> rien à mettre à jour

# Ne pas se re-synchroniser quand on travaille DANS Lodekit lui-même.
ORIGIN="$(git remote get-url origin 2>/dev/null || true)"
case "$ORIGIN" in *[/:]loangm/Lodekit|*[/:]loangm/Lodekit.git|*[/:]loangm/Lodekit/*) quiet ;; esac

# --- Token (jamais commité, lu depuis l'environnement) ----------------------
TOKEN="${LODEKIT_TOKEN:-${GH_TOKEN:-${GITHUB_TOKEN:-}}}"
[ -n "$TOKEN" ] || quiet   # pas de token -> on saute en silence

# --- Récupérer la dernière version du kit -----------------------------------
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
git clone --depth 1 "https://x-access-token:${TOKEN}@github.com/loangm/Lodekit.git" \
  "$TMP/Lodekit" >/dev/null 2>&1 || quiet   # réseau/accès KO -> silence
SRC="$TMP/Lodekit/.claude"
[ -d "$SRC" ] || quiet

# --- Re-sync des éléments DU KIT seulement ----------------------------------
# kit.config, settings.local.json et CLAUDE.md NE sont jamais écrasés.
# Empreinte du kit (hors fichiers locaux) pour détecter un vrai changement.
sig() {
  find .claude -type f ! -name kit.config ! -name settings.local.json -print0 2>/dev/null \
    | sort -z | xargs -0 cat 2>/dev/null | sha1sum 2>/dev/null
}
BEFORE="$(sig)"

# Dossiers (skills, hooks) : OVERLAY — on met à jour/ajoute sans supprimer un
# éventuel skill PROPRE au projet. (cp remplace l'inode -> ce script en cours
# de remplacement continue de tourner sans souci.)
for d in skills hooks; do
  [ -d "$SRC/$d" ] || continue
  mkdir -p ".claude/$d"
  cp -r "$SRC/$d/." ".claude/$d/"
done
# Fichiers du kit (mono-fichier, propriété du kit) : remplacement direct.
for f in settings.json kit.config.example MEMOIRE.md; do
  [ -e "$SRC/$f" ] && cp -f "$SRC/$f" ".claude/$f"
done
chmod +x .claude/hooks/*.sh 2>/dev/null || true

CHANGED=0; [ "$(sig)" != "$BEFORE" ] && CHANGED=1

if [ "$CHANGED" -eq 1 ]; then
  ctx "Kit Lodekit re-synchronisé depuis loangm/Lodekit (skills/hooks/mémoire à jour). Au besoin, lis les leçons accumulées : .claude/MEMOIRE.md."
else
  ctx "Kit Lodekit déjà à jour. Leçons accumulées disponibles dans .claude/MEMOIRE.md."
fi
