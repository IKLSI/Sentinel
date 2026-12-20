---
name: commit
description: Composer des commits Sentinel conformes (gitmoji + titre français), groupés par contexte logique, sans push. Déclencher pour « commit », « commite ça », « fais un commit », « commite les changements ».
---

# Commit (gitmoji français)

Règles de format : `~/.claude/modules/GIT_RULES.md` (liste des gitmojis autorisés, critères de séparation). **Jamais de push sans demande explicite.**

## Étape 1 — Vérifier

1. `git config user.email` : l'identité locale du dépôt doit être celle de l'utilisateur pour Sentinel ; si elle diffère, s'arrêter et demander via `AskUserQuestion`.
2. `git branch --show-current` : dans Sentinel, l'utilisateur travaille directement sur `main` ; ne pas créer de branche sauf demande.
3. `git status` + `git diff` : relire tout ce qui part, écarter tout fichier sensible (`.env*`, `*secret*`, `*credential*`) et tout fichier généré non voulu.
4. Si `Domain/Constants/Realtime{Constants,Resources}.cs` a bougé : `client/src/domains/realtime/contract.gen.ts` régénéré et inclus, sinon la CI échoue.

## Étape 2 — Composer

Format **`<gitmoji> <Titre>`** : un espace, titre en français, majuscule, verbe à l'infinitif, plus de 6 caractères.

- ✅ `✨ Ajouter l'export SBOM au détail projet`
- ✅ `🗃️ Ajouter la policy RLS sur la table des suppressions`
- ✅ `🔧 Étendre le lint et le formatage Biome à client/scripts`
- ❌ `Add SBOM export` (anglais, sans gitmoji) · ❌ `✨Ajouter…` (pas d'espace) · ❌ `💄 Bouton` (pas de verbe)

## Étape 3 — Committer

- Grouper par **contexte logique** : séparer doc et code, features indépendantes, correctifs sans lien ; ne pas séparer back et front d'une même feature ni migration et entité.
- `git add <fichiers>` ciblé (jamais `git add .` à l'aveugle), puis `git commit -m "..."` par groupe.
- Pas de `--no-verify`, pas d'`--amend` sur un commit déjà poussé.
- Annoncer la liste des commits créés ; **ne pas pousser** tant que l'utilisateur ne l'a pas demandé.
