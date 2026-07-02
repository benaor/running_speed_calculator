import type { Dependencies } from "./dependencies/Dependencies.type";

export class Main {
  public dependencies: Dependencies;

  constructor() {
    this.dependencies = this.setupDependencies();
  }

  setupDependencies(): Dependencies {
    let importPath: {
      prodDependencies: Dependencies;
      testDependencies: Dependencies;
      devDependencies: Dependencies;
    };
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
        importPath = require("./dependencies/dependencies.dev");
        dependencies = importPath.devDependencies;
        break;
    }

    return dependencies;
  }
}

export const app = new Main();
