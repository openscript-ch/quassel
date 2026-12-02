import { Module } from "@nestjs/common";
import { CarersController } from "./carers/carers.controller.js";
import { CarersService } from "./carers/carers.service.js";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Carer } from "./carers/carer.entity.js";
import { LanguagesController } from "./languages/languages.controller.js";
import { LanguagesService } from "./languages/languages.service.js";
import { Language } from "./languages/language.entity.js";

@Module({
  imports: [MikroOrmModule.forFeature([Carer, Language])],
  controllers: [CarersController, LanguagesController],
  providers: [CarersService, LanguagesService],
})
export class DefaultsModule {}
