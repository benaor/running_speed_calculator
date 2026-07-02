---
name: react-conventions
description: React and React Native coding conventions with TypeScript. Use this skill when creating components, writing hooks, or reviewing React/React Native code. Enforces naming conventions, component structure, typing patterns, accessibility, and performance best practices.
---

# React Conventions

Coding conventions for React and React Native with TypeScript. It defines how to write good components, props, hooks and styles with tailwind (uniwind).
By keeping in mind accessibility, performances (with and without react-compiler) and testability.

## Exports & Naming

### Named exports only

```typescript
// ✅ Good
export const Button = ({ label }: ButtonProps) => { ... };

// ❌ Bad
export default function Button({ label }) { ... }
```

### Component typing

```typescript
// ✅ Good
interface ButtonProps {
  label: string;
  onPress: VoidFunction;
}

export const Button = ({ label, onPress }: ButtonProps) => {
  return <Pressable onPress={onPress}><Text>{label}</Text></Pressable>;
};

// ❌ Bad
export const Button: FC<ButtonProps> = ({ label, onPress }) => { ... };
```

### Naming conventions

| Element          | Convention                  | Example            |
| ---------------- | --------------------------- | ------------------ |
| Component        | PascalCase                  | `UserProfile.tsx`  |
| Props interface  | `[Component]Props`          | `UserProfileProps` |
| Hook             | camelCase with `use` prefix | `useAuth.ts`       |
| Hook return type | `[Hook]Return`              | `UseAuthReturn`    |

## Component Structure

Order within a component file:

```typescript
// 1. Imports
import { useState } from "react";
import { View, Text, Pressable } from "react-native";

// 2. Types
type UserCardProps = Readonly<{
  name: string;
  avatarUrl?: string;
  onPress: VoidFunction;
}>;

// 3. Component
export const UserCard  = ({ name, avatarUrl, onPress }: UserCardProps) => {
  // 3a. Hooks
  const [isPressed, setIsPressed] = useState(false);

  // 3b. Derived state / computed values
  const displayName = name.toUpperCase();

  // 3c. Handlers
  const handlePress = () => {
    setIsPressed(true);
    onPress();
  };

  // 3d. Render
  return (
    <Pressable onPress={handlePress} className="p-4 bg-white rounded-lg">
      <Text className="text-lg font-bold">{displayName}</Text>
    </Pressable>
  );
};
```

### JSX readability

Extract complex logic from JSX:

```typescript
// ✅ Good
const showError = hasError && !isLoading;
const statusText = isOnline ? "Connected" : "Offline";

return (
  <View>
    {showError && <ErrorMessage />}
    <Text>{statusText}</Text>
  </View>
);

// ❌ Bad
return (
  <View>
    {hasError && !isLoading && <ErrorMessage />}
    <Text>{isOnline ? "Connected" : "Offline"}</Text>
  </View>
);
```

## Props

### Readonly by default

Use the `Readonly` utility type:

```typescript
// ✅ Good
type CardProps = Readonly<{
  title: string;
  subtitle?: string;
}>;

// ❌ Bad — verbose
interface CardProps {
  readonly title: string;
  readonly subtitle?: string;
}
```

### Children with PropsWithChildren

```typescript
// ✅ Good — use PropsWithChildren
type ContainerProps = PropsWithChildren<
  Readonly<{
    padding?: number;
  }>
>;

// Or with no additional props
type WrapperProps = PropsWithChildren;

// ❌ Bad — manual children typing
type ContainerProps = Readonly<{
  children: ReactNode;
  padding?: number;
}>;
```

### Default values via destructuring

```typescript
// ✅ Good
export const Button = ({
  variant = "primary",
  size = "medium",
  disabled = false,
}: ButtonProps) => { ... };

// ❌ Bad — deprecated pattern
Button.defaultProps = {
  variant: "primary",
};
```

### Optional vs required

Be intentional:

```typescript
type FormFieldProps = Readonly<{
  // Required — component cannot function without these
  label: string;
  value: string;
  onChange: (value: string) => void;

  // Optional — sensible defaults exist
  placeholder?: string;
  disabled?: boolean;
  errorMessage?: string;
}>;
```

## Hooks

### Naming

```typescript
// ✅ Good
const useAuth = () => { ... };
const useUserProfile = (userId: string) => { ... };

// ❌ Bad
const authHook = () => { ... };
const getUserProfile = () => { ... };
```

### One hook per file

```
hooks/
├── useAuth.ts
├── useToggle.ts
└── useDebounce.ts
```

### Explicit return type

```typescript
// ✅ Good
interface UseToggleReturn {
  isOn: boolean;
  toggle: VoidFunction;
  setOn: VoidFunction;
  setOff: VoidFunction;
}

export const useToggle = (initial = false): UseToggleReturn => {
  const [isOn, setIsOn] = useState(initial);

  return {
    isOn,
    toggle: () => setIsOn((v) => !v),
    setOn: () => setIsOn(true),
    setOff: () => setIsOn(false),
  };
};
```

### Rules of hooks

```typescript
// ✅ Good — hooks at top level, stable order
export const Component = ({ userId }: Props) => {
  const [state, setState] = useState(null);
  const user = useUser(userId);

  // ...
};

// ❌ Bad — conditional hook
export const Component = ({ userId }: Props) => {
  if (userId) {
    const user = useUser(userId); // ❌ Conditional
  }
};

// ❌ Bad — hook in loop
items.map((item) => {
  const data = useData(item.id); // ❌ In loop
});
```

## Performance

### React Compiler

React 19+ with React Compiler handles most memoization automatically. Avoid premature optimization:

```typescript
// ✅ With React Compiler — usually no manual memoization needed
export const List = ({ items, onItemPress }: ListProps) => {
  const sortedItems = items.sort((a, b) => a.name.localeCompare(b.name));

  return (
    <FlatList
      data={sortedItems}
      renderItem={({ item }) => (
        <ListItem item={item} onPress={() => onItemPress(item.id)} />
      )}
    />
  );
};
```

### When to manually optimize

Only optimize when you measure a performance problem:

```typescript
// Manual memo — only if React Compiler is not enabled or insufficient
export const ExpensiveComponent = memo(({ data }: Props) => {
  // Heavy render
});

// Manual useCallback — only for non-compiled code or specific perf issues
const handlePress = useCallback(() => {
  onPress(id);
}, [onPress, id]);

// Manual useMemo — only for genuinely expensive computations
const processedData = useMemo(() => {
  return heavyComputation(rawData);
}, [rawData]);
```

### FlatList optimization

```typescript
// ✅ Good
<FlatList
  data={items}
  keyExtractor={(item) => item.id}
  renderItem={renderItem}
  getItemLayout={(_, index) => ({
    length: ITEM_HEIGHT,
    offset: ITEM_HEIGHT * index,
    index,
  })}
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  windowSize={5}
/>;

// Extract renderItem to avoid recreation
const renderItem = useCallback(
  ({ item }: { item: Item }) => <ItemCard item={item} />,
  []
);
```

### Avoid inline arrays in props

```typescript
// ✅ Good — stable reference
const emptyArray: Item[] = [];

<FlatList data={items ?? emptyArray} />

// ❌ Bad — new array reference every render
<FlatList data={items ?? []} />
```

## Accessibility

### Required attributes

```typescript
// ✅ Good
<Pressable
  onPress={handlePress}
  accessibilityRole="button"
  accessibilityLabel="Submit form"
  accessibilityHint="Submits your information and proceeds to the next step"
  accessibilityState={{ disabled: isLoading }}
>
  <Text>Submit</Text>
</Pressable>

// ❌ Bad — no accessibility info
<Pressable onPress={handlePress}>
  <Text>Submit</Text>
</Pressable>
```

### Accessibility roles

Use appropriate roles:

| Element          | Role                          |
| ---------------- | ----------------------------- |
| Clickable action | `button`                      |
| Navigation link  | `link`                        |
| Text input       | `none` (handled by TextInput) |
| Image            | `image`                       |
| Header text      | `header`                      |
| Checkbox         | `checkbox`                    |
| Switch           | `switch`                      |
| Tab              | `tab`                         |

### Accessibility state

```typescript
<Pressable
  accessibilityRole="checkbox"
  accessibilityState={{
    checked: isChecked,
    disabled: isDisabled,
  }}
>
  <Text>Accept terms</Text>
</Pressable>
```

### Screen reader considerations

```typescript
// Group related elements
<View accessibilityRole="summary" accessibilityLabel={`${title}. ${subtitle}`}>
  <Text>{title}</Text>
  <Text>{subtitle}</Text>
</View>

// Hide decorative elements
<Image
  source={decorativeIcon}
  accessibilityElementsHidden={true}
  importantForAccessibility="no-hide-descendants"
/>
```

## Testability

### testID from constants only

Never hardcode testIDs. Always use the centralized constants:

```typescript
// constants/testIDs.ts
export const TestIDs = {
  Login: {
    emailInput: "login-email-input",
    passwordInput: "login-password-input",
    submitButton: "login-submit-button",
    errorMessage: "login-error-message",
  },
  Profile: {
    avatar: "profile-avatar",
    nameText: "profile-name-text",
    editButton: "profile-edit-button",
  },
} as const;
```

### Usage

```typescript
// ✅ Good — from constants
import { TestIDs } from "@/constants/testIDs";

<Pressable testID={TestIDs.Login.submitButton} onPress={handleSubmit}>
  <Text>Submit</Text>
</Pressable>

<TextInput
  testID={TestIDs.Login.emailInput}
  value={email}
  onChangeText={setEmail}
/>

// ❌ Bad — hardcoded
<Pressable testID="submit-button" onPress={handleSubmit}>
  <Text>Submit</Text>
</Pressable>
```

### Naming convention

```
Pattern: [screen]-[element]-[action?]
Format: kebab-case

Examples:
- login-email-input
- profile-save-button
- home-user-list
- settings-notifications-toggle
```
