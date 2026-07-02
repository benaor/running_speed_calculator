# Setup React Clean Architecture

Set up the Clean Architecture scaffolding on an **existing** Expo project — folder structure, DI system, test utils, and tsconfig path aliases. Does not create a project or install dependencies.

## Folder structure to create

```
src/
├── ui/                              # Global components and hooks
│   ├── components/                  # Atomic Design
│   │   ├── atoms/                   # e.g., Button, Text, Icon
│   │   ├── molecules/               # e.g., InputField, Card
│   │   ├── organisms/               # e.g., Header, Form
│   │   └── templates/               # e.g., PageLayout
│   ├── hooks/                       # Global hooks (useToggle, useDebounce)
│   └── theme/                       # Palette, fonts, spacing
│
├── modules/
│   └── shared/                      # Cross-cutting concerns
│       └── infrastructure/          # Shared infrastructure
│           ├── config/
│           │   ├── dependencies/    # DI configuration (centralized)
│           │   │   ├── Dependencies.type.ts
│           │   │   ├── dependencies.dev.ts
│           │   │   ├── dependencies.prod.ts
│           │   │   └── dependencies.test-env.ts
│           │   └── main.ts          # Application bootstrap
│           └── ui/
│               ├── hooks/
│               │   └── useDependencies.tsx
│               └── test-utils/      # Test utilities (centralized)
│                   ├── render.tsx
│                   └── renderHook.tsx
│
├── constants/                       # TestIDs, screen names
├── types/                           # General types (ISO8601, DeepPartial)
└── utils/                           # Utility functions
```

## Files to create

### 1. DI — Dependency Injection

**src/modules/shared/infrastructure/config/dependencies/Dependencies.type.ts**:

```typescript
export type Dependencies = {
  // Services will be added by setup-* commands
};
```

**src/modules/shared/infrastructure/config/dependencies/dependencies.dev.ts**:

```typescript
import { Dependencies } from "./Dependencies.type";

export const devDependencies: Dependencies = {};
```

**src/modules/shared/infrastructure/config/dependencies/dependencies.prod.ts**:

```typescript
import { Dependencies } from "./Dependencies.type";

export const prodDependencies: Dependencies = {};
```

**src/modules/shared/infrastructure/config/dependencies/dependencies.test-env.ts**:

```typescript
import { Dependencies } from "./Dependencies.type";

export const testDependencies: Dependencies = {};
```

**src/modules/shared/infrastructure/config/main.ts**:

```typescript
import { Dependencies } from "./dependencies/Dependencies.type";

export class Main {
  public dependencies: Dependencies;

  constructor() {
    this.dependencies = this.setupDependencies();
  }

  setupDependencies(): Dependencies {
    let importPath;
    let dependencies: Dependencies;

    switch (process.env.NODE_ENV) {
      case "production":
        importPath = require("./dependencies/dependencies.prod");
        dependencies = importPath.prodDependencies;
        break;
      case "test":
        importPath = require("./dependencies/dependencies.test-env");
        dependencies = importPath.testDependencies;
        break;
      default:
      case "development":
        importPath = require("./dependencies/dependencies.dev");
        dependencies = importPath.devDependencies;
        break;
    }

    return dependencies;
  }
}

export const app = new Main();
```

### 2. DependenciesProvider + hook

**src/modules/shared/infrastructure/ui/hooks/useDependencies.tsx**:

```typescript
import { createContext, ReactNode, useContext } from 'react';
import { Dependencies } from '@modules/shared/infrastructure/config/dependencies/Dependencies.type';
import { app } from '@modules/shared/infrastructure/config/main';

const DependenciesContext = createContext<Dependencies | null>(null);

export const DependenciesProvider = ({
  children,
  dependencies,
}: {
  children: ReactNode;
  dependencies?: Partial<Dependencies>;
}) => (
  <DependenciesContext.Provider
    value={{ ...app.dependencies, ...dependencies }}
  >
    {children}
  </DependenciesContext.Provider>
);

export const useDependencies = () => {
  const context = useContext(DependenciesContext);
  if (!context)
    throw new Error(
      'useDependencies must be used within a DependenciesProvider',
    );
  return context;
};
```

### 3. Test utils

**src/modules/shared/infrastructure/ui/test-utils/renderHook.tsx**:

```typescript
import {
  renderHook as originalRenderHook,
  RenderHookResult,
} from '@testing-library/react-native';
import { ComponentType, ReactNode } from 'react';
import { Dependencies } from '@modules/shared/infrastructure/config/dependencies/Dependencies.type';
import { DependenciesProvider } from '@modules/shared/infrastructure/ui/hooks/useDependencies';

const Wrapper: ComponentType<{
  children: ReactNode;
  dependencies?: Partial<Dependencies>;
  ExtendedWrapper?: ComponentType<any>;
}> = ({ children, dependencies, ExtendedWrapper }) => (
  <DependenciesProvider dependencies={dependencies}>
    {ExtendedWrapper ? (
      <ExtendedWrapper>{children}</ExtendedWrapper>
    ) : (
      children
    )}
  </DependenciesProvider>
);

export type RenderHookOptions<Props> = {
  initialProps?: Props;
  wrapper?: ComponentType<any>;
  dependencies?: Partial<Dependencies>;
};

export function renderHook<Result, Props>(
  renderCallback: (props: Props) => Result,
  options?: RenderHookOptions<Props>,
): RenderHookResult<Result, Props> {
  return originalRenderHook(renderCallback, {
    initialProps: options?.initialProps,
    wrapper: ({ children }) => (
      <Wrapper
        dependencies={options?.dependencies}
        ExtendedWrapper={options?.wrapper}
        children={children}
      />
    ),
  });
}
```

**src/modules/shared/infrastructure/ui/test-utils/render.tsx**:

```typescript
import { render as originalRender, RenderResult } from '@testing-library/react-native';
import { ComponentType, ReactElement, ReactNode } from 'react';
import { Dependencies } from '@modules/shared/infrastructure/config/dependencies/Dependencies.type';
import { DependenciesProvider } from '@modules/shared/infrastructure/ui/hooks/useDependencies';

const Wrapper: ComponentType<{
  children: ReactNode;
  dependencies?: Partial<Dependencies>;
  ExtendedWrapper?: ComponentType<any>;
}> = ({ children, dependencies, ExtendedWrapper }) => (
  <DependenciesProvider dependencies={dependencies}>
    {ExtendedWrapper ? (
      <ExtendedWrapper>{children}</ExtendedWrapper>
    ) : (
      children
    )}
  </DependenciesProvider>
);

export type RenderOptions = {
  wrapper?: ComponentType<any>;
  dependencies?: Partial<Dependencies>;
};

export function render(
  ui: ReactElement,
  options?: RenderOptions,
): RenderResult {
  return originalRender(ui, {
    wrapper: ({ children }) => (
      <Wrapper
        dependencies={options?.dependencies}
        ExtendedWrapper={options?.wrapper}
        children={children}
      />
    ),
  });
}
```

### 4. tsconfig.json

Update the existing `tsconfig.json` to add path aliases under `compilerOptions`:

```json
{
  "compilerOptions": {
    "strict": true,
    "paths": {
      "@ui/*": ["src/ui/*"],
      "@modules/*": ["src/modules/*"],
      "@constants/*": ["src/constants/*"],
      "@types/*": ["src/types/*"],
      "@utils/*": ["src/utils/*"]
    }
  }
}
```

Merge these into the existing `compilerOptions` — do not replace the whole file.

## Steps

1. Create the complete folder structure (`src/ui/`, `src/modules/shared/infrastructure/`, `src/constants/`, `src/types/`, `src/utils/`)
2. Create the full DI system (`Dependencies.type.ts`, 3 env files, `main.ts`)
3. Create `DependenciesProvider` + `useDependencies` hook
4. Create test utils (`render.tsx` + `renderHook.tsx`)
5. Update `tsconfig.json` with path aliases (merge into existing `compilerOptions`)
6. Verify TypeScript compiles
