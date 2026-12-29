import { loadEnv, searchForWorkspaceRoot, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import { globSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const preconnectToApi = (apiUrl: string | undefined): Plugin => ({
  name: "preconnect-to-api",
  transformIndexHtml: () =>
    apiUrl
      ? [
          {
            tag: "link",
            attrs: {
              rel: "preconnect",
              href: new URL(apiUrl).origin,
              crossorigin: "use-credentials",
            },
            injectTo: "head-prepend",
          },
        ]
      : [],
});

const TEST_FILES = "src/tests/**/*.{test,spec}.{ts,tsx}";

const testFilesMockingModules = () =>
  globSync(TEST_FILES, { cwd: __dirname })
    .filter((file) =>
      readFileSync(path.join(__dirname, file), "utf8").includes("vi.mock"),
    )
    .map((file) => file.replaceAll("\\", "/"));

const PRELOADED_FONTS = [
  /bricolage-grotesque-latin-opsz-normal-.+\.woff2$/,
];

const preloadFonts = (): Plugin => ({
  name: "preload-fonts",
  transformIndexHtml: {
    order: "post",
    handler: (_, context) =>
      Object.keys(context.bundle ?? {})
        .filter((fileName) =>
          PRELOADED_FONTS.some((pattern) => pattern.test(fileName)),
        )
        .map((fileName) => ({
          tag: "link",
          attrs: {
            rel: "preload",
            href: `/${fileName}`,
            as: "font",
            type: "font/woff2",
            crossorigin: "",
          },
          injectTo: "head",
        })),
  },
});

export default defineConfig(({ mode }) => ({
  plugins: [
    preconnectToApi(loadEnv(mode, __dirname).VITE_API_URL),
    preloadFonts(),
    tanstackRouter({
      target: "react",
      autoCodeSplitting: true,
      routesDirectory: "./src/routes",
      generatedRouteTree: "./src/routeTree.gen.ts",
    }),
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: "vendor",
              test: /node_modules[\\/](react|react-dom|scheduler|@emotion|@tanstack[\\/](react-query|query-core|react-router|router-core|history))[\\/]/,
            },
          ],
        },
      },
    },
  },
  server: {
    port: 3000,
    fs: {
      allow: [
        searchForWorkspaceRoot(__dirname),
        path.resolve(__dirname, "../server/src/API/Resources/Locales"),
      ],
    },
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
      "/hubs": {
        target: "http://localhost:5000",
        changeOrigin: true,
        ws: true,
      },
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/tests/setup.ts"],
    css: false,
    projects: [
      {
        test: {
          name: "shared",
          isolate: false,
          include: [TEST_FILES],
          exclude: testFilesMockingModules(),
        },
      },
      {
        test: { name: "isolated", include: testFilesMockingModules() },
      },
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "html", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "node_modules/**",
        "dist/**",
        "src/tests/**",
        "src/routeTree.gen.ts",
        "**/*.config.*",
        "**/types/**",
      ],
    },
  },
}));
