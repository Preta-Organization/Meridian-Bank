import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "wbg4p1cq",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted at https://meridian-demo-bank.sanity.studio after `npm run deploy`.
  studioHost: "meridian-demo-bank",
});
