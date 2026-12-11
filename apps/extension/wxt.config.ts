import { defineConfig } from "wxt";

export default defineConfig({
  manifest: {
    name: "SalesPilot AI",
    description: "Find prospective customers for your business.",
    version: "0.1.0",
    permissions: ["sidePanel", "activeTab"],
    action: {},
    side_panel: {
      default_path: "sidepanel.html",
    },
  },
});
