import { Module } from "@nestjs/common";
import { ParticipantsService } from "./participants/participants.service.js";
import { ParticipantsController } from "./participants/participants.controller.js";
import { MikroOrmModule } from "@mikro-orm/nestjs";
import { Participant } from "./participants/participant.entity.js";
import { EntriesController } from "./entries/entries.controller.js";
import { EntriesService } from "./entries/entries.service.js";
import { EntryLanguagesService } from "./entry-languages/entry-languages.service.js";
import { QuestionnairesService } from "./questionnaires/questionnaires.service.js";
import { QuestionnairesController } from "./questionnaires/questionnaires.controller.js";
import { EntryLanguagesController } from "./entry-languages/entry-languages.controller.js";
import { StudiesController } from "./studies/studies.controller.js";
import { StudiesService } from "./studies/studies.service.js";
import { Entry } from "./entries/entry.entity.js";
import { EntryLanguage } from "./entry-languages/entry-language.entity.js";
import { Questionnaire } from "./questionnaires/questionnaire.entity.js";
import { Study } from "./studies/study.entity.js";
import { StudyParticipantsController } from "./study-participants/study-participants.controller.js";
import { StudyParticipantsService } from "./study-participants/study-participants.service.js";

@Module({
  imports: [MikroOrmModule.forFeature([Entry, EntryLanguage, Participant, Questionnaire, Study])],
  providers: [ParticipantsService, EntriesService, EntryLanguagesService, QuestionnairesService, StudiesService, StudyParticipantsService],
  controllers: [
    ParticipantsController,
    EntriesController,
    QuestionnairesController,
    EntryLanguagesController,
    StudiesController,
    StudyParticipantsController,
  ],
})
export class ResearchModule {}
