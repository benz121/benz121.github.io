import { defineConfig } from "fumadocs-mdx/config";

export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: {
      fallbackLanguage: "text",
      langAlias: {
        sqlite3: "sql",
        kusto: "sql",
        kql: "sql",
        reg: "ini",
        evtx: "text",
        cmd: "bat",
        ps1: "powershell",
      },
    },
  },
});
