Ce fichier a pour objectif la prise de note et d'enrichir la discussion.
Il n'a pas pour objectif d'être lu, ni d'être pris en référence.
Ce n'est pas une documentation. C'est un fourre-tout personnel.

### Challenge

Après avoir demandé a Claude Design de l'aide pour les maquettes, il m'a donné le prjet Clé en main. 
C'est bien mais il faut quand même se demarqué. 
Le risque c'est d'en faire trop et d'overengineering le test. 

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

### React 

Crée avec bun init --react=tailwind 
React 19+ avec compiler (gain de temps sur la memoization, plus rapide a écrire et plus lisible)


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

Calculs: 

> le client calcule pour l'UX offline/synchrone, le serveur recalcule depuis les entrées pour rester source d'autorité sur le document (PDF) généré. même code, package partagé, zéro divergence

### GIT 

tout passe sur Master sans PR. Conventional commit (gérer par l'IA)
Plus rapide, pas de contrainte de collaboration car je suis seul.


### Types 

J'ai choisi d'utiliser des branded types. Plus strict que des primitifs et moins contraignants/verbeux que des Value objects.

### PDF 

react-pdf donne flexbox + composants, c'est plus rapide d'arriver à un beau résultat.  
de plus c'est cohérence avec la stack React, layout déclaratif pour les tableaux...

---

### TODO 

- favicon 
- Utiliser chart.js ou une autre lib pour les graphs. J'ai utiliser des simple <div> ici. Pas besoin de plus. 
- Pas besoin de SSR car les formules sont connu, on ne cherche pas à les cacher.
- les computes sont plutôt simple, pas besoin de déporter côté serveur. l'app peut tourner 100% hors ligne de cette façon (sauf pour le print, mais c'est demandé). 
- Ameliorer l'ux des inputs avec des inputs controlable 
- Ajouter un bouton de reset ? (mais c'est une décision produit) 
- J'ai vibecodé l'install et la config du react-compiler sans vraiment vérifier. A première vue ça à l'air de fonctionner correctement mais je devrais controler la config avec plus d'attention
- C'est pas du tout responsive
- Lancer React-doctor
- penser a l'Accessibilité 
- Monitoring 
- Analytics
- Error tracking (Sentry)
- Ajouter react-query pour le server-state management ? Je l'ai pas mis car j'ai qu'un endpoint a appeler
- Gstion des erreurs plus fine 
- Meilleur coverage (plus attentif aux tests)