import { Module } from "@nestjs/common";
import { APP_FILTER } from "@nestjs/core";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { SentryGlobalFilter, SentryModule } from "@sentry/nestjs/setup";
import { ConfigModule } from "./config/config.module.js";
import { SystemModule } from "./system/system.module.js";
import { DefaultsModule } from "./defaults/defaults.module.js";
import { ResearchModule } from "./research/research.module.js";
import config from "./../mikro-orm.config.js";

@Module({
  imports: [SentryModule.forRoot(), MikroOrmModule.forRoot(config), ConfigModule, SystemModule, DefaultsModule, ResearchModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
  ],
})
export class AppModule {}
