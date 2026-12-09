import "reflect-metadata";
import { type DynamicModule, Global, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module.js";
import { Config } from "./config.js";

@Global()
@Module({})
class ConfigModule {
  static with(config: Config): DynamicModule {
    return { module: ConfigModule, providers: [{ provide: Config, useValue: config }], exports: [Config] };
  }
}

@Module({})
class RootModule {
  static with(config: Config): DynamicModule {
    return { module: RootModule, imports: [ConfigModule.with(config), AppModule] };
  }
}

/** Builds the app without listening, so tests and hosting adapters can use it. */
export async function createApp(config = new Config(process.env), opts: { quiet?: boolean } = {}) {
  const app = await NestFactory.create<NestExpressApplication>(RootModule.with(config), {
    logger: opts.quiet ? false : ["error", "warn", "log"],
  });
  app.setGlobalPrefix("api");
  app.set("trust proxy", 1);           // the channel proxy sets x-forwarded-for
  app.disable("x-powered-by");
  app.use(cookieParser());
  app.enableShutdownHooks();
  return { app, config };
}
