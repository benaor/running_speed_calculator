# Add Screen

Generate a screen within an existing bounded context with its viewModel.

## Arguments

`$ARGUMENTS` = `[ScreenName]` (e.g., `Settings` or `authentication/Login`)

If format is `context/Screen`, use the specified bounded context. Otherwise, ask which module to place it in.

## Generated structure

```
src/modules/[bounded-context]/infrastructure/ui/
├── screens/
│   └── [ScreenName]Screen.tsx
└── viewModels/
    └── use[ScreenName].viewModel.tsx
```

- route in `app/`

## Files to create

### 1. ViewModel

**src/modules/[context]/infrastructure/ui/viewModels/use[ScreenName].viewModel.tsx**:

- Import `useDependencies` from `@modules/shared/infrastructure/ui/hooks/useDependencies`
- Retrieve necessary services via DI
- Manage states (loading, error, data) with `useState`
- Call existing use cases / commands / queries from the module
- Expose a clean interface to the screen:

  ```typescript
  export const use[ScreenName]ViewModel = () => {
    const { /* services */ } = useDependencies();

    // states, handlers, effects...

    return {
      // data
      // actions
      // states (isLoading, error...)
    };
  };
  ```

### 2. Screen

**src/modules/[context]/infrastructure/ui/screens/[ScreenName]Screen.tsx**:

- Pure UI with UniWind `className`
- Zero business logic, everything comes from the viewModel
- Pattern:

  ```tsx
  import { use[ScreenName]ViewModel } from '../viewModels/use[ScreenName].viewModel';

  export function [ScreenName]Screen() {
    const { /* destructure viewModel */ } = use[ScreenName]ViewModel();

    return (
      // UniWind UI
    );
  }
  ```

### 3. Route

**app/[route].tsx**:

- Re-export only:
  ```tsx
  export { [ScreenName]Screen as default } from '@modules/[context]/infrastructure/ui/screens/[ScreenName]Screen';
  ```

## Steps

1. Identify the target bounded context (ask if not explicit)
2. Create the viewModel with `useDependencies()` and existing use cases
3. Create the pure UI screen that consumes the viewModel
4. Create the route in app/ (re-export)
5. Verify TypeScript compiles
