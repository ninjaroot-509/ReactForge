# ReactForge

Projet en préparation sous licence MIT. Le MVP reste à implémenter.

## Plan de travail

Stack : React, TypeScript, Vite, Storybook, Vitest, Playwright.
Objectif : bibliothèque de composants dashboard : DataTable filtres/tri/pagination, date range, select recherche, formulaires, modal/drawer, sidebar/layout/KPI, intégration graphiques accessibles, loading/empty/error ; thème clair/sombre, tokens cohérents, accessibilité clavier.
MVP : design tokens et DataTable accessible documentée, testée. Ajouter les composants indépendants progressivement. Design minimal et professionnel, pas de copie d'une bibliothèque sous licence incompatible.

Critère de validation du MVP — Trier au clavier et vérifier l’ordre des lignes et le focus.

## Vérification

node --version && node --test setup.test.mjs

Ce contrôle vérifie uniquement les prérequis et la documentation. Lors du premier développement, verrouiller les dépendances et ajouter le test fonctionnel décrit ci-dessus.
