import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "wbg4p1cq",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Hosted on Vercel (apps/studio/vercel.json). Only used if someone runs `npm run deploy`.
  studioHost: "meridian-demo-bank",
});
