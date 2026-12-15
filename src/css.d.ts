// The content script imports its CSS as a string and puts it into the
// panel's shadow root (esbuild loader "text", see scripts/build.mjs).
declare module "*.css?inline" {
  const css: string;
  export default css;
}

// The settings page imports its stylesheet; esbuild writes it to options.css.
declare module "*.css";
