// Bundles src/ into extension/. The outputs are committed so the extension
// can be loaded unpacked straight from a checkout.
import { build } from "esbuild";

const common = {
  bundle: true,
  platform: "browser",
  target: "chrome123", // CSS field-sizing for the growing answer field
  legalComments: "none",
  jsx: "automatic",
  jsxImportSource: "preact",
};

// "./panel.css?inline" becomes a string the panel puts into its shadow root.
const inlineCss = {
  name: "inline-css",
  setup(b) {
    b.onResolve({ filter: /\.css\?inline$/ }, async (args) => {
      const resolved = await b.resolve(args.path.replace(/\?inline$/, ""), { resolveDir: args.resolveDir, kind: "import-statement" });
      return { path: resolved.path, namespace: "inline-css" };
    });
    b.onLoad({ filter: /.*/, namespace: "inline-css" }, async (args) => {
      // Bundle @imports (the shared tokens) into one stylesheet first.
      const result = await build({ entryPoints: [args.path], bundle: true, write: false, minify: true, logLevel: "silent" });
      return { contents: result.outputFiles[0].text, loader: "text" };
    });
  },
};

await Promise.all([
  // The service worker is a module (manifest: background.type = "module").
  build({ ...common, entryPoints: ["src/background.ts"], outfile: "extension/background.js", format: "esm", minify: true }),
  // Content scripts and the options page are classic scripts.
  build({ ...common, entryPoints: ["src/content.tsx"], outfile: "extension/content.js", format: "iife", plugins: [inlineCss] }),
  // Writes options.js and options.css.
  build({ ...common, entryPoints: ["src/options.tsx"], outfile: "extension/options.js", format: "iife" }),
]);
