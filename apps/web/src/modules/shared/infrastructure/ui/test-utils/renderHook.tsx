import type { Dependencies } from "@modules/shared/infrastructure/config/dependencies/Dependencies.type";
import { DependenciesProvider } from "@modules/shared/infrastructure/ui/hooks/useDependencies";
import { renderHook as originalRenderHook, type RenderHookResult } from "@testing-library/react";
import type { ComponentType, ReactNode } from "react";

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

export type RenderHookOptions<Props> = {
  initialProps?: Props;
  // biome-ignore lint/suspicious/noExplicitAny: wrapper accepts arbitrary component props
  wrapper?: ComponentType<any>;
  dependencies?: Partial<Dependencies>;
};

export function renderHook<Result, Props>(
  renderCallback: (props: Props) => Result,
  options?: RenderHookOptions<Props>,
): RenderHookResult<Result, Props> {
  return originalRenderHook(renderCallback, {
    initialProps: options?.initialProps,
    wrapper: ({ children }: { children: ReactNode }) => (
      <Wrapper dependencies={options?.dependencies} ExtendedWrapper={options?.wrapper}>
        {children}
      </Wrapper>
    ),
  });
}
