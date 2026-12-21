import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://barefootdive.app",
  output: "static",
  trailingSlash: "always",
  build: {
    // The CSP blocks inline styles, so every stylesheet must be a file.
    inlineStylesheets: "never",
  },
  devToolbar: { enabled: false },
});
