// Bundles src/ into extension/. The outputs are committed so the extension
// can be loaded unpacked straight from a checkout.
import { build } from "esbuild";

const common = { bundle: true, platform: "browser", target: "chrome120", minify: false, legalComments: "none" };

await Promise.all([
  // The service worker is a module (manifest: background.type = "module").
  build({ ...common, entryPoints: ["src/background.js"], outfile: "extension/background.js", format: "esm", minify: true }),
  // Content scripts and the options page are classic scripts.
  build({ ...common, entryPoints: ["src/content.js"], outfile: "extension/content.js", format: "iife" }),
  build({ ...common, entryPoints: ["src/options.js"], outfile: "extension/options.js", format: "iife" }),
]);
