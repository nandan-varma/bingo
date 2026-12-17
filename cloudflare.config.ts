import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "bingo",
    compatibilityDate: "2026-12-17",
    assets: {
      notFoundHandling: "single-page-application",
    },
    domains: ["bingo.nandanvarma.com"],
  },
} satisfies CloudflareConfig;
