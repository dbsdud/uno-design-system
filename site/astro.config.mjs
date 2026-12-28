import react from "@astrojs/react";
import { defineConfig } from "astro/config";

export default defineConfig({ site: "https://design.hwang.uno", integrations: [react()], devToolbar: { enabled: false } });
