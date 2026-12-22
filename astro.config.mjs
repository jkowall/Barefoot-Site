import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://barefootdive.app",
  output: "static",
  trailingSlash: "always",
  build: {
    // The CSP blocks inline styles, so every stylesheet must be a file.
    inlineStylesheets: "never",
  },
  // Highlighted code would carry inline styles.
  markdown: { syntaxHighlight: false },
  devToolbar: { enabled: false },
});
