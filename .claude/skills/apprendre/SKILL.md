---
name: apprendre
description: Capitaliser une leçon dans Lodekit pour que le kit s'améliore à chaque projet. À déclencher quand loangm dit "apprends", "/apprendre", "retiens ça", "note pour la prochaine fois", "remonte ça dans Lodekit", ou quand Claude vient de résoudre un piège non trivial, a été corrigé, ou a découvert une préférence durable. Classe l'info, l'écrit au bon endroit dans le dépôt loangm/Lodekit, puis commit + push.
---

# Skill : /apprendre — Lodekit qui apprend

But : transformer une leçon de terrain (piège résolu, correction de loangm,
préférence, bug ouvert) en **amélioration durable du kit**, poussée sur
`loangm/Lodekit` pour que **tous les projets** en profitent. Réponds en français.

## Quand l'utiliser (proactif)
Proposer `/apprendre` — sans l'imposer — dès que :
- loangm **corrige** une façon de faire, ou exprime une **préférence** durable ;
- on a **résolu un piège** non trivial (réseau, build, déploiement, outil…) ;
- on a découvert une **limite / bug** à régler plus tard.
⚠️ Ne PAS l'utiliser pour un détail propre à UN seul projet → ça va dans le
`CLAUDE.md` du projet, pas dans le kit.

## Étape 1 — Formuler la leçon (1-3 phrases)
Clarifier : *quoi*, *pourquoi*, *quoi faire à la place*. Si c'est ambigu,
**poser une question** à loangm avant d'écrire (le kit doit poser les bonnes
questions, pas deviner).

## Étape 2 — Classer (où la leçon doit vivre)
| Type de leçon | Destination dans Lodekit |
|---|---|
| Préférence durable (style, langue, format, workflow) | `CLAUDE.template.md` + une ligne dans le tableau du `README.md` |
| Piège / solution technique (stack, déploiement, outil) | le **skill concerné** (`deploy`, `setup`…) **et** une ligne dans `.claude/MEMOIRE.md` |
| Bug ouvert / chantier à régler | section « 🚧 Chantier » du `README.md` |
| Transversal ou pas encore stabilisé | `.claude/MEMOIRE.md` (entrée datée) |

> Hygiène : quand une entrée de `MEMOIRE.md` devient une **règle stable**, la
> déplacer dans le skill/template concerné et la retirer de la mémoire.

## Étape 3 — Écrire dans le dépôt Lodekit (pas le projet courant)
Le kit source = **`loangm/Lodekit`**. Travailler sur un clone à jour, puis pousser :
```bash
rm -rf /tmp/Lodekit && git clone https://github.com/loangm/Lodekit /tmp/Lodekit
# Repo privé / session sans accès → demander un token GitHub à loangm et cloner via :
#   git clone https://x-access-token:<TOKEN>@github.com/loangm/Lodekit.git /tmp/Lodekit
cd /tmp/Lodekit
git config user.name "loangm"; git config user.email "loangm@users.noreply.github.com"
# … appliquer la modif au bon fichier (cf. Étape 2) …
git add -A && git commit -m "learn(<scope>): <leçon en une ligne>"
# push avec backoff réseau 2s/4s/8s/16s ; JAMAIS --force
git push origin HEAD:main
```

## Étape 4 — Propager au projet courant (si utile tout de suite)
Si la leçon change un skill/hook utile dès maintenant ici :
`cp -r /tmp/Lodekit/.claude/. ./.claude/` (préserve `kit.config`).

## Étape 5 — Confirmer
En une phrase : *quelle leçon*, *où elle a été rangée*, *poussée sur Lodekit*.

## Règles
- Français ; commits `learn(scope): description` ; identité `loangm`.
- Une leçon = un seul endroit clair (éviter les doublons). Garder `MEMOIRE.md` court.
- Ne jamais committer de secret / token.
