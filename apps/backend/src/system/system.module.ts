import { Module } from "@nestjs/common";
import { UsersService } from "./users/users.service.js";
import { UsersController } from "./users/users.controller.js";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { User } from "./users/user.entity.js";
import { SessionService } from "./session/session.service.js";
import { SessionController } from "./session/session.controller.js";
import { APP_GUARD } from "@nestjs/core";
import { SessionGuard } from "./session/session.guard.js";
import { RolesGuard } from "./users/roles.guard.js";
import { HealthController } from "./health/health.controller.js";
import { TerminusModule } from "@nestjs/terminus";
import { StatusController } from "./status/status.controller.js";
import { ExportController } from "./export/export.controller.js";
import { ExportService } from "./export/export.service.js";
import { ConfigModule } from "../config/config.module.js";
import { ConfigService } from "@nestjs/config";
import { ReportsController } from "./reports/reports.controller.js";
import { ReportsService } from "./reports/reports.service.js";

@Module({
  imports: [MikroOrmModule.forFeature([User]), TerminusModule, ConfigModule],
  controllers: [UsersController, SessionController, HealthController, StatusController, ExportController, ReportsController],
  providers: [
    UsersService,
    SessionService,
    ExportService,
    ReportsService,
    ConfigService,
    { provide: APP_GUARD, useClass: SessionGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    ReportsService,
  ],
})
export class SystemModule {}
