# Setup React Compiler

Enable React Compiler across the entire project for automatic memoization of all components and hooks. No more manual `useMemo`, `useCallback`, or `React.memo`.

## Prerequisites

Run the health check to verify compatibility:

```bash
bunx react-compiler-healthcheck@latest
```

## Installation

**SDK 54+** (Babel auto-configured):

```bash
bunx expo install babel-plugin-react-compiler@beta
bunx expo install eslint-plugin-react-compiler -- -D
```

**SDK 53** (also needs the runtime):

```bash
bunx expo install babel-plugin-react-compiler@beta react-compiler-runtime@beta
bunx expo install eslint-plugin-react-compiler -- -D
```

## Files to create/modify

### 1. App config — Enable the experiment

**app.json** — add:

```json
{
  "expo": {
    "experiments": {
      "reactCompiler": true
    }
  }
}
```

### 2. ESLint — Enforce Rules of React

First ensure ESLint is set up:

```bash
bunx expo lint
```

Then update **eslint.config.js** (flat config):

```javascript
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const reactCompiler = require("eslint-plugin-react-compiler");

module.exports = defineConfig([
  expoConfig,
  reactCompiler.configs.recommended,
  {
    ignores: ["dist/*"],
  },
]);
```

### 3. Clear Metro cache

```bash
bunx expo start --clear
```

## Verification

Open React DevTools — optimized components show a "Memo ✨" badge.

## Steps

1. Run the health check (`bunx react-compiler-healthcheck@latest`)
2. Install `babel-plugin-react-compiler` (+ runtime if SDK 53)
3. Add `experiments.reactCompiler: true` to app.json
4. Install `eslint-plugin-react-compiler` and update ESLint config
5. Clear Metro cache (`bunx expo start --clear`)
6. Verify with React DevTools that components show "Memo ✨"
