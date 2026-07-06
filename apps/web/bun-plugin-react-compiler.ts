import { transformAsync } from "@babel/core";
import reactCompiler from "babel-plugin-react-compiler";
import type { BunPlugin } from "bun";

/**
 * Bun bundler plugin that runs the React Compiler
 * (`babel-plugin-react-compiler`) over every JSX/TSX source file.
 *
 * Bun has no Babel step of its own, so we wrap Babel here:
 * - `@babel/preset-typescript` strips the TS types while keeping the JSX,
 * - the compiler auto-memoises components/hooks (React 19 built-in runtime),
 * - the returned code keeps its JSX (`loader: "jsx"`) so Bun finishes the job.
 *
 * NOTE: Babel is pinned to v7 (see package.json). babel-plugin-react-compiler@1
 * mis-handles the Babel 8 AST for default-valued destructured params
 * (`{ foo = 1 }`) and silently bails on those components.
 */
const bunPluginReactCompiler: BunPlugin = {
  name: "react-compiler",
  setup(build) {
    build.onLoad({ filter: /\.[jt]sx$/ }, async (args) => {
      const source = await Bun.file(args.path).text();

      const result = await transformAsync(source, {
        filename: args.path,
        babelrc: false,
        configFile: false,
        sourceMaps: "inline",
        parserOpts: { plugins: ["jsx", "typescript"] },
        presets: ["@babel/preset-typescript"],
        plugins: [[reactCompiler, { target: "19" }]],
      });

      if (!result?.code) {
        throw new Error(`react-compiler: empty transform output for ${args.path}`);
      }

      return { contents: result.code, loader: "jsx" };
    });
  },
};

export default bunPluginReactCompiler;
