import { defineConfig } from "vite";

export default defineConfig({
  preview: {
    allowedHosts: process.env.REVOLTE_PREVIEW_DOMAIN
      ? [`4173-${process.env.REVOLTE_PREVIEW_DOMAIN}`]
      : []
  }
});
