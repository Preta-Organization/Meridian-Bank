// Vercel serverless entry. Vercel runs `npm run build` (tsc → dist/), then sends every request here.
// The Nest app is built once per warm instance and reused.
import { createApp } from "../dist/app.js";

let instance;

async function getExpress() {
  instance ??= (async () => {
    const { app } = await createApp();
    await app.init();
    return app.getHttpAdapter().getInstance();
  })().catch((err) => {
    instance = undefined; // try again on the next request
    throw err;
  });
  return instance;
}

export default async function handler(req, res) {
  const express = await getExpress();
  express(req, res);
}
