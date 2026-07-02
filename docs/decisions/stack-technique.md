Ce fichier a pour objectif la prise de note et d'enrichir la discussion.
Il n'a pas pour objectif d'être lu, ni d'être pris en référence.
Ce n'est pas une documentation. C'est un fourre-tout personnel.

### Monorepo

Le monorepo pour des raisons évidente de facilité.
Aussi parce que c'est un atout pour l'agentic coding.

### Bun

Plus rapide, plus simple a configurer.
c'est un toolchain tout-en-un.
Il embarque nativement runner, package manager, bundler, testing tools ...
C'est du TS/TSX natif.
plus rapide que npm, avec cache global et hardlinks.

JavaScriptCore au lieu de V8, écrit en Zig/Rust. Coldstart plus rapide et empreinte mémoire plus basse

### Biome

Pour linter et formatter.
Plus rapide qu'eslint + prettier
Tout en un (quasi pas de config) -> préférable face à oxlint.

### Infra

Pas de docker par contrainte de temps.
Pas d'autres développeur, pas de contrainte de dev ni de déploiement prévu = pas d'intérêt.

### Agentic

Claude code
réutilisation de skills existant sur un de mes projets.
Perfectible, mais compatible avec la contrainte de temps.

### Architecture

Hexagonal architecture des deux côté.
Raisons principales:

- Bonne maitrise du sujet
- Simple à appréhender
- Les skills et commands claude déjà présent vont dans ce sens. Le cout de mise en place est absorbé par l'IA.
