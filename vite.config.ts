import { fileURLToPath, URL } from "node:url";

import { configDefaults, defineConfig } from "vite-plus";
import vue from "@vitejs/plugin-vue";

const viteBaseConfig = {
  plugins: [vue()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
};

export default defineConfig(({ mode }) => {
  // Default base URL for the server when not provided via environment files.
  // Use localhost in development, and '/api' in production. This replacement
  // is applied at build time so it's safe to stringify here.
  const defaultServerBase =
    mode === "development" ? "http://localhost:8000/api" : "/api";

  return {
    fmt: {
      printWidth: 80,
      sortImports: false,
      sortPackageJson: false,
    },
    lint: {
      jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
      rules: { "vite-plus/prefer-vite-plus-imports": "error" },
      options: {
        typeAware: true,
        // Keep vue-tsc as the type checker for SFCs and recursive Pinia stores.
        // The bundled native checker reports TS5088 for these store types.
        typeCheck: false,
      },
    },
    test: {
      environment: "jsdom",
      exclude: [...configDefaults.exclude, "e2e/**"],
      root: fileURLToPath(new URL("./", import.meta.url)),
    },
    ...viteBaseConfig,
    // Provide a build-time default for import.meta.env.VITE_SERVER_BASE_URL so the
    // app has a sensible value even if no .env file is present.
    define: {
      "import.meta.env.VITE_SERVER_BASE_URL": JSON.stringify(defaultServerBase),
    },
  };
});
