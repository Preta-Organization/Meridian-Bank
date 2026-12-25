// Runs in the browser before the app becomes interactive (Next.js instrumentation-client).
import { startPostHog } from "@/lib/analytics/posthog";

startPostHog();
