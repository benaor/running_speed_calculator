# Campus Coach

Prédiction de temps de course (formule de Riegel), allures d'entraînement et plan de course exportable en PDF.

## Prérequis

Le projet tourne entièrement sur [Bun](https://bun.sh) (≥ 1.2). Pas de Node, pas de Docker.

```sh
curl -fsSL https://bun.sh/install | bash
```

## Lancer le projet

```sh
bun install
bun dev
```

- **Web** : http://localhost:3000
- **API** : http://localhost:3001 (l'app web proxifie `/api/*` vers l'API en dev, donc pas de CORS à gérer)

Autres commandes utiles :

```sh
bun test        # tous les tests du monorepo
bun typecheck   # tsc sur chaque workspace
bun lint        # biome check
```

## Structure

```
packages/core   # Domaine partagé : Riegel, allures, plan de course (pur TS, zéro dépendance)
apps/web        # React 19 (Bun serve + HMR, Tailwind)
apps/api        # Hono — endpoint POST /api/race-plan/pdf
```

## Choix techniques

- **Bun** — toolchain tout-en-un (runtime, package manager, bundler, test runner, TS natif). Une seule installation, quasi zéro config, démarrage rapide.
- **Monorepo + package `core` partagé** — le client calcule en local pour une UX synchrone/offline ; le serveur recalcule depuis les entrées pour rester source d'autorité sur le PDF généré. Même code partagé = zéro divergence entre les deux.
- **Pas de SSR** — le SSR sert surtout le SEO et le premier rendu de pages riches en contenu. Ici tout dépend de la saisie utilisateur : il n'y a rien à pré-rendre côté serveur, une SPA suffit.
- **Calculs 100 % côté client** — les formules sont publiques (rien à cacher côté serveur) et trop simples pour justifier un aller-retour réseau. Résultat : réponse instantanée et app utilisable hors ligne (seul l'export PDF requiert l'API, comme demandé).
- **Architecture hexagonale des deux côtés** — domaine isolé et testable, ports/adapters pour l'I/O (HTTP, PDF). Coût de mise en place faible car c'est un pattern que je maîtrise bien et que mon outillage supporte (voir skills Claude).
- **Branded types** plutôt que value objects — la rigueur des types (impossible de confondre `Seconds` et `Kilometers`) sans la verbosité des classes.
- **React 19 + React Compiler** — memoization automatique, code plus lisible sans `useMemo`/`useCallback`. Optimization quasi automatique.
- **Biome** — linter + formatter en un seul outil, quasi sans config, bien plus rapide qu'ESLint + Prettier et rapide à setup.
- **react-pdf** — layout déclaratif (flexbox, composants) cohérent avec la stack React ; plus rapide d'arriver à un PDF propre qu'avec une génération bas niveau. 
- **Graphiques en `<div>`** — volontaire : le besoin (barres d'allures) ne justifiait pas une lib de charting (chart.js par exemple).
- **Git : conventional commits** — Pas de contrainte de collaboration ; Historique propre malgré tout.
- **Pas de Docker** — pas de déploiement prévu ni d'autres développeurs, l'installation se résume à Bun.

## Avec plus de temps

### Produit & UI

- **Responsive** — l'UI est pensée desktop uniquement, c'est le premier chantier.
- **Accessibilité** — audit complet (navigation clavier, labels, contrastes, lecteur d'écran).
- **UX des formulaires** — inputs contrôlés plus fins, meilleure saisie des temps/allures, bouton reset (décision produit à valider).
- **Gestion d'erreurs plus fine** — messages contextualisés côté formulaire, gestion des erreurs réseau/API sur l'export PDF (retry, feedback utilisateur).
- **Vraie lib de graphiques** (chart.js ou équivalent) si les visualisations devaient s'enrichir — les `<div>` actuels suffisent pour des barres d'allures, pas au-delà.
- **Favicon et finitions** (title, meta, états de chargement).

### Qualité & tests

- **Meilleure couverture de tests** — le domaine `core` est bien couvert, les adapters et l'UI le sont moins ; j'aurais aussi été plus attentif à la qualité de chaque test (cas limites, messages d'erreur).
- **Tests E2E** (Playwright) sur le parcours principal : saisie → prédiction → export PDF.
- **Audit de la config React Compiler** — installée rapidement, fonctionnelle en apparence, mais je devrais contrôler la config avec plus d'attention (et passer React Doctor sur l'app).

### Industrialisation

- **CI** (GitHub Actions) — lint, typecheck, tests sur chaque push ; peu utile seul sur master, indispensable dès qu'on collabore.
- **Docker + déploiement** — écartés ici faute de besoin, mais premiers prérequis pour mettre l'app en production.
- **Observabilité** — error tracking (Sentry), monitoring, analytics pour comprendre l'usage réel.

### Architecture

- **react-query** pour le server-state si le nombre d'endpoints augmentait — un seul appel API aujourd'hui, ça ne se justifiait pas.
- **Validation partagée des entrées** — le schéma zod de l'API pourrait être mutualisé dans `core` pour valider aussi côté client.
