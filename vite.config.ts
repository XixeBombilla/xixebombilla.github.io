import { defineConfig, createServer, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import MillionLint from "@million/lint";

// Renders <App /> to static HTML at build time and puts it inside
// <div id="root">, so search engines and link previews get the real page
// text instead of an empty shell. main.tsx then hydrates that HTML.
function prerender(): Plugin {
  let root: string | undefined;
  return {
    name: "prerender-app",
    apply: "build",
    configResolved(config) {
      root = config.root;
    },
    transformIndexHtml: {
      order: "post",
      async handler(html) {
        const server = await createServer({
          root,
          configFile: false,
          logLevel: "error",
          appType: "custom",
          server: { middlewareMode: true, hmr: false, ws: false },
          optimizeDeps: { noDiscovery: true, include: [] },
          esbuild: { jsx: "automatic" },
        });
        try {
          const { default: App } = await server.ssrLoadModule("/src/App.tsx");
          const { createElement } = await import("react");
          const { renderToString } = await import("react-dom/server");
          const appHtml = renderToString(createElement(App));
          const placeholder = '<div id="root"></div>';
          if (!html.includes(placeholder)) {
            throw new Error(`prerender: ${placeholder} not found in index.html`);
          }
          return html.replace(placeholder, `<div id="root">${appHtml}</div>`);
        } finally {
          await server.close();
        }
      },
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), MillionLint.vite(), prerender()],
});
