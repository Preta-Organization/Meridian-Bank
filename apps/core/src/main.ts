import { createApp } from "./app.js";

const { app, config } = await createApp();
await app.listen(config.port);
console.log(`meridian-core listening on :${config.port}`);
