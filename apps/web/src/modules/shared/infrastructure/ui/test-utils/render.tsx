import type { Dependencies } from "@modules/shared/infrastructure/config/dependencies/Dependencies.type";
import { DependenciesProvider } from "@modules/shared/infrastructure/ui/hooks/useDependencies";
import { render as originalRender, type RenderResult } from "@testing-library/react";
import type { ComponentType, ReactElement, ReactNode } from "react";

const Wrapper: ComponentType<{
  children: ReactNode;
  dependencies?: Partial<Dependencies>;
  // biome-ignore lint/suspicious/noExplicitAny: wrapper accepts arbitrary component props
  ExtendedWrapper?: ComponentType<any>;
}> = ({ children, dependencies, ExtendedWrapper }) => (
  <DependenciesProvider dependencies={dependencies}>
    {ExtendedWrapper ? <ExtendedWrapper>{children}</ExtendedWrapper> : children}
  </DependenciesProvider>
);

export type RenderOptions = {
  // biome-ignore lint/suspicious/noExplicitAny: wrapper accepts arbitrary component props
  wrapper?: ComponentType<any>;
  dependencies?: Partial<Dependencies>;
};

export function render(ui: ReactElement, options?: RenderOptions): RenderResult {
  return originalRender(ui, {
    wrapper: ({ children }: { children: ReactNode }) => (
      <Wrapper dependencies={options?.dependencies} ExtendedWrapper={options?.wrapper}>
        {children}
      </Wrapper>
    ),
  });
}
