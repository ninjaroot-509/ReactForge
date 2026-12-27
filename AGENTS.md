
## ReactForge — règles de contribution

- Compte GitHub autorisé : ninjaroot-509. Vérifier l'identité authentifiée, le propriétaire/remote, la branche et l'état Git avant chaque écriture. Respecter l'auteur Git légitime ; ne jamais falsifier l'auteur ou créer une autre identité.
- Ne pas ajouter d'attribution promotionnelle IA non demandée dans le code, README, commits, issues ou PR ; pas de trailer Co-authored-by inventé. Préserver toutes les attributions/licences requises, contributions existantes, et toute information imposée par GitHub, Codex ou une politique applicable. Ne jamais modifier les métadonnées pour masquer ou falsifier la provenance.
- Issues uniquement pour bugs, fonctionnalités, tests et améliorations réels. Rechercher les tickets/PR déjà ouverts avant de créer ; prioriser et lier chaque PR à l'issue pertinente. Aucun ticket artificiel ni répétitif.
- Branches dédiées ; commits atomiques et Conventional Commits (feat, fix, refactor, test, docs, perf, chore). Séparer implementation, tests et documentation uniquement lorsqu'il existe une distinction logique. Aucun commit vide, historique réécrit ou fractionnement artificiel.
- PRs ciblées, résumé honnête, résultats de tests réels, risques et limites. Pousser uniquement la branche autorisée ; ne pas forcer push ni fusionner sans autorisation et checks requis. Si une PR pertinente reste ouverte, l'améliorer plutôt que créer un doublon.
- Ne pas traiter le nombre de contributions comme un objectif. Préférence pour plusieurs livrables utiles et indépendants uniquement s'ils sont justifiés. Qualité, tests, CI, documentation, sécurité et maintenabilité avant volume.
- Pas de secrets, tokens, .env réels ni données clients dans Git, issues, logs ou PR. Exemples synthétiques seulement. Pas d'exécution sur un système de production sans autorisation explicite.
- En fin de session : liens vers issues/PRs, commits, tests exécutés (succès/échec/non exécutés), état CI et prochaine action. Si aucun changement utile n'est justifié, le dire et terminer sans commit ni PR.

## Plan

Stack : React, TypeScript, Vite, Storybook, Vitest, Playwright.
Objectif : bibliothèque de composants dashboard : DataTable filtres/tri/pagination, date range, select recherche, formulaires, modal/drawer, sidebar/layout/KPI, intégration graphiques accessibles, loading/empty/error ; thème clair/sombre, tokens cohérents, accessibilité clavier.
MVP : design tokens et DataTable accessible documentée, testée. Ajouter les composants indépendants progressivement. Design minimal et professionnel, pas de copie d'une bibliothèque sous licence incompatible.

Critère de validation du MVP — Trier au clavier et vérifier l’ordre des lignes et le focus.

## Vérification

node --version && node --test setup.test.mjs

Ce contrôle vérifie uniquement les prérequis et la documentation. Lors du premier développement, verrouiller les dépendances et ajouter le test fonctionnel décrit ci-dessus.
