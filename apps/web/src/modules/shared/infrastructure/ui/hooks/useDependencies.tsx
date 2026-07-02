import type { Dependencies } from "@modules/shared/infrastructure/config/dependencies/Dependencies.type";
import { app } from "@modules/shared/infrastructure/config/main";
import { createContext, type ReactNode, useContext } from "react";

const DependenciesContext = createContext<Dependencies | null>(null);

export const DependenciesProvider = ({
  children,
  dependencies,
}: {
  children: ReactNode;
  dependencies?: Partial<Dependencies>;
}) => (
  <DependenciesContext.Provider value={{ ...app.dependencies, ...dependencies }}>
    {children}
  </DependenciesContext.Provider>
);

export const useDependencies = () => {
  const context = useContext(DependenciesContext);
  if (!context) throw new Error("useDependencies must be used within a DependenciesProvider");
  return context;
};
