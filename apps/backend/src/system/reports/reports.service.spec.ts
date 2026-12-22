import { Test, TestingModule } from "@nestjs/testing";
import { ReportsService } from "./reports.service.js";
import { Collection, EntityManager } from "@mikro-orm/postgresql";
import { Questionnaire } from "../../research/questionnaires/questionnaire.entity.js";
import { Language } from "../../defaults/languages/language.entity.js";
import { EntryLanguage } from "../../research/entry-languages/entry-language.entity.js";
import { Participant } from "../../research/participants/participant.entity.js";
import { Entry } from "../../research/entries/entry.entity.js";

describe("ReportsService", () => {
  let service: ReportsService;

  let participant: Participant;
  let questionnaire: Questionnaire;
  let language1: Language;
  let language2: Language;
  let language3: Language;
  let language4: Language;
  let language5: Language;
  let entryLanguage1: EntryLanguage;
  let entryLanguage2: EntryLanguage;
  let entryLanguage3: EntryLanguage;
  let entryLanguage4: EntryLanguage;
  let entryLanguage5: EntryLanguage;
  let entry1: Entry;
  let entry2: Entry;
  let entry3: Entry;
  let entry4: Entry;
  let entry5: Entry;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReportsService,
        {
          provide: EntityManager,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<ReportsService>(ReportsService);

    questionnaire = new Questionnaire();
    questionnaire.duration = 1;
    participant = new Participant();
    participant.questionnaires = new Collection(participant, [questionnaire]);
    language1 = new Language();
    language1.id = 1;
    language2 = new Language();
    language2.id = 2;
    language3 = new Language();
    language3.id = 3;
    language4 = new Language();
    language4.id = 4;
    language5 = new Language();
    language5.id = 5;
    entryLanguage1 = new EntryLanguage();
    entryLanguage1.language = language1;
    entryLanguage1.ratio = 100;
    entryLanguage2 = new EntryLanguage();
    entryLanguage2.language = language2;
    entryLanguage2.ratio = 100;
    entryLanguage3 = new EntryLanguage();
    entryLanguage3.language = language3;
    entryLanguage3.ratio = 100;
    entryLanguage4 = new EntryLanguage();
    entryLanguage4.language = language4;
    entryLanguage4.ratio = 100;
    entryLanguage5 = new EntryLanguage();
    entryLanguage5.language = language5;
    entryLanguage5.ratio = 100;
    entry1 = new Entry();
    entry1.weekday = 0;
    entry1.entryLanguages = new Collection(entry1, [entryLanguage1]);
    entry2 = new Entry();
    entry2.weekday = 0;
    entry2.entryLanguages = new Collection(entry2, [entryLanguage2]);
    entry3 = new Entry();
    entry3.weekday = 0;
    entry3.entryLanguages = new Collection(entry3, [entryLanguage3]);
    entry4 = new Entry();
    entry4.weekday = 0;
    entry4.entryLanguages = new Collection(entry4, [entryLanguage4]);
    entry5 = new Entry();
    entry5.weekday = 0;
    entry5.entryLanguages = new Collection(entry5, [entryLanguage5]);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("getParticipantExposure", () => {
    it("should get durations", async () => {
      entry1.startedAt = "07:00:00";
      entry1.endedAt = "08:00:00";

      entry2.startedAt = "08:00:00";
      entry2.endedAt = "09:00:00";

      questionnaire.entries = new Collection(questionnaire, [entry1, entry2]);

      const exposure = await service.getParticipantExposure(participant);

      expect(exposure.get(language1)).toEqual(60 * 60);
      expect(exposure.get(language2)).toEqual(60 * 60);
    });

    it("should get durations for all types of overlapping", async () => {
      entry1.startedAt = "07:00:00";
      entry1.endedAt = "17:00:00";

      entry2.startedAt = "08:00:00";
      entry2.endedAt = "13:00:00";

      entry3.startedAt = "09:00:00";
      entry3.endedAt = "10:00:00";

      entry4.startedAt = "14:00:00";
      entry4.endedAt = "15:00:00";

      entry5.startedAt = "16:00:00";
      entry5.endedAt = "19:00:00";

      questionnaire.entries = new Collection(questionnaire, [entry1, entry2, entry3, entry4, entry5]);

      const exposure = await service.getParticipantExposure(participant);

      // 07:00-08:00 (100%) + 08:00-09:00 (50%) + 09:00-10:00 (33%) + 10:00-13:00 (50%) + 13:00-14:00 (100%) + 14:00-15:00 (50%) + 15:00-16:00 (100%) + 16:00-17:00 (50%)
      expect(exposure.get(language1)).toEqual((1 + 1 / 2 + 1 / 3 + 3 / 2 + 1 + 1 / 2 + 1 + 1 / 2) * 60 * 60);
      // 08:00-09:00 (50%) + 09:00-10:00 (33%) + 10:00-13:00 (50%)
      expect(exposure.get(language2)).toEqual(Math.round((1 / 2 + 1 / 3 + 3 / 2) * 60 * 60));
      // 09:00-10:00 (33%)
      expect(exposure.get(language3)).toEqual((1 / 3) * 60 * 60);
      // 14:00-15:00 (50%)
      expect(exposure.get(language4)).toEqual((1 / 2) * 60 * 60);
      // 16:00-17:00 (50%) + 17:00-19:00 (100%)
      expect(exposure.get(language5)).toEqual((1 / 2 + 2) * 60 * 60);
    });

    it("should get durations if there are gaps", async () => {
      entry1.startedAt = "07:00:00";
      entry1.endedAt = "08:00:00";

      entry2.startedAt = "09:00:00";
      entry2.endedAt = "10:00:00";

      questionnaire.entries = new Collection(questionnaire, [entry1, entry2]);

      const exposure = await service.getParticipantExposure(participant);

      expect(exposure.get(language1)).toEqual(60 * 60);
      expect(exposure.get(language2)).toEqual(60 * 60);
    });

    it("should consider ratio for multiple languages", async () => {
      entryLanguage1.ratio = 60;
      entryLanguage2.ratio = 40;

      entry1.entryLanguages = new Collection(entry1, [entryLanguage1, entryLanguage2]);
      entry1.startedAt = "07:00:00";
      entry1.endedAt = "08:00:00";

      questionnaire.entries = new Collection(questionnaire, [entry1]);

      const exposure = await service.getParticipantExposure(participant);

      expect(exposure.get(language1)).toEqual(0.6 * 60 * 60);
      expect(exposure.get(language2)).toEqual(0.4 * 60 * 60);
    });

    it("should consider weekly recurring", async () => {
      entry1.weeklyRecurring = 1;
      entry2.weeklyRecurring = 2;

      entry1.startedAt = "08:00:00";
      entry2.startedAt = "08:00:00";
      entry1.endedAt = "09:00:00";
      entry2.endedAt = "09:00:00";

      questionnaire.entries = new Collection(questionnaire, [entry1, entry2]);

      const exposure = await service.getParticipantExposure(participant);

      expect(exposure.get(language1)).toEqual((2 / 3) * 60 * 60);
      expect(exposure.get(language2)).toEqual((1 / 3) * 60 * 60);
    });

    it("should only consider last period", async () => {
      const questionnaire2 = new Questionnaire();
      questionnaire.startedAt = new Date("2025-10-10");
      questionnaire.endedAt = new Date("2025-10-20");
      questionnaire2.startedAt = new Date("2025-10-21");
      questionnaire2.endedAt = new Date("2025-10-30");
      participant.questionnaires = new Collection(participant, [questionnaire, questionnaire2]);
      questionnaire2.duration = 1;

      entry1.startedAt = "08:00:00";
      entry2.startedAt = "08:00:00";
      entry1.endedAt = "09:00:00";
      entry2.endedAt = "09:00:00";

      questionnaire.entries = new Collection(questionnaire, [entry1]);
      questionnaire2.entries = new Collection(questionnaire, [entry2]);

      participant.questionnaires.matching = vi.fn().mockResolvedValue([questionnaire2]);

      const exposure = await service.getParticipantExposure(participant, { lastPeriod: true });
      expect(exposure.get(language2)).toEqual(1 * 60 * 60);
    });

    it("should consider cutoff date", async () => {
      const questionnaire2 = new Questionnaire();
      questionnaire.startedAt = new Date("2025-10-10");
      questionnaire.endedAt = new Date("2025-10-20");
      questionnaire2.startedAt = new Date("2025-10-21");
      questionnaire2.endedAt = new Date("2025-10-31");
      participant.questionnaires = new Collection(participant, [questionnaire, questionnaire2]);
      questionnaire2.duration = 1;

      entry1.startedAt = "08:00:00";
      entry2.startedAt = "08:00:00";
      entry3.startedAt = "10:00:00";
      entry4.startedAt = "10:00:00";
      entry1.endedAt = "09:00:00";
      entry2.endedAt = "09:00:00";
      entry3.endedAt = "11:00:00";
      entry4.endedAt = "11:00:00";

      entry3.entryLanguages = new Collection(entry3, [entryLanguage3]);
      entry4.entryLanguages = new Collection(entry4, [entryLanguage3]);

      questionnaire.entries = new Collection(questionnaire, [entry1, entry3]);
      questionnaire2.entries = new Collection(questionnaire, [entry2, entry4]);

      const exposure = await service.getParticipantExposure(participant, { cutoffDate: "2025-10-15" });
      expect(exposure.get(language1)).toEqual((1 / 2) * 60 * 60);
      expect(exposure.get(language2)).toEqual(1 * 60 * 60);
      expect(exposure.get(language3)).toEqual(1 * 60 * 60 + (1 / 2) * 60 * 60);
    });
  });
});
