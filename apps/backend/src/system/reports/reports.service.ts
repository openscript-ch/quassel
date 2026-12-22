import { Collection, EntityManager } from "@mikro-orm/postgresql";
import { Injectable } from "@nestjs/common";
import { Participant } from "../../research/participants/participant.entity.js";
import { Entry } from "../../research/entries/entry.entity.js";
import { differenceInSeconds, parse } from "date-fns";
import { stringify } from "csv-stringify/sync";
import { Language } from "../../defaults/languages/language.entity.js";
import { entriesByInterval, getPositiveDiff } from "@quassel/utils";
import { Questionnaire } from "../../research/questionnaires/questionnaire.entity.js";

type LanguageExposure = Map<Language, number>;

type LanguageExposureOptions = {
  lastPeriod?: boolean;
  cutoffDate?: string;
};

@Injectable()
export class ReportsService {
  constructor(private readonly em: EntityManager) {}

  async evaluatedLanguageExposure(studyId: number, options?: LanguageExposureOptions) {
    const participants = await this.em.findAll(Participant, {
      where: { questionnaires: { participant: { studies: { id: studyId } } } },
      populate: [
        "questionnaires",
        "questionnaires.entries",
        "questionnaires.entries.entryLanguages",
        "questionnaires.entries.entryLanguages.language",
      ],
    });

    const columnKeys = new Set(["participant"]);

    const evaluatedExposurePerParticipant = await Promise.all(
      participants.map(async (participant) => {
        const exposure = await this.getParticipantExposure(participant, options);
        const sortedExposureEntries = Array.from(exposure).sort(([_a, exposureA], [_b, exposureB]) => exposureB - exposureA);
        const exposureSum = sortedExposureEntries.reduce((acc, [_, exposure]) => acc + exposure, 0);

        return sortedExposureEntries.reduce(
          (acc, [language, duration], index) => {
            acc[`L${index + 1}`] = duration / exposureSum;
            acc[`L${index + 1}_id`] = language.id;
            acc[`L${index + 1}_name`] = language.name;
            columnKeys
              .add(`L${index + 1}`)
              .add(`L${index + 1}_id`)
              .add(`L${index + 1}_name`);

            return acc;
          },
          { participant: participant.id }
        );
      })
    );

    return stringify(evaluatedExposurePerParticipant, { header: true, columns: Array.from(columnKeys) });
  }

  async getParticipantExposure(participant: Participant, options?: LanguageExposureOptions) {
    const questionnaires = await this.getQuestionnaires(participant, options?.lastPeriod);
    return questionnaires.reduce<LanguageExposure>((acc, questionnaire) => {
      const entriesByWeekday = this.groupByWeekday(questionnaire.entries);
      const cutOffRatio = this.cutoffRatio(questionnaire, options?.cutoffDate);

      entriesByWeekday.forEach((weekday) => {
        entriesByInterval(weekday).forEach((entriesInInterval, [start, end]) => {
          const duration = this.durationInSeconds(start, end);
          const intervalFractions = entriesInInterval.reduce((acc, entry) => acc + 1 / (entry.weeklyRecurring ?? 1), 0);
          entriesInInterval.forEach((entry) => {
            const supervisionRatio = 1 / (intervalFractions * (entry.weeklyRecurring ?? 1));

            entry.entryLanguages.map(({ language, ratio }) => {
              acc.set(language, (acc.get(language) ?? 0) + (ratio / 100) * duration * supervisionRatio * questionnaire.duration * cutOffRatio);
            });
          });
        });
      });

      return acc;
    }, new Map());
  }

  private async getQuestionnaires(participant: Participant, lastPeriod?: boolean) {
    if (lastPeriod) {
      const latest = await participant.questionnaires.matching({
        orderBy: { endedAt: "desc" },
        limit: 1,
      });

      return new Collection(participant, latest, true);
    }

    return participant.questionnaires;
  }

  private cutoffRatio(questionnaire: Questionnaire, cutoffDate?: string) {
    if (!cutoffDate) {
      return 1;
    }

    const date = new Date(cutoffDate);
    if (questionnaire.startedAt > date) {
      return 1;
    }

    if (questionnaire.endedAt < date) {
      return 0;
    }

    return getPositiveDiff(date, questionnaire.endedAt) / getPositiveDiff(questionnaire.startedAt, questionnaire.endedAt);
  }

  private durationInSeconds(start: string, end: string) {
    return differenceInSeconds(parse(end, "HH:mm:ss", new Date()), parse(start, "HH:mm:ss", new Date()));
  }

  private groupByWeekday(entries: Collection<Entry, object>) {
    return entries.reduce<Entry[][]>((acc, cur) => {
      acc[cur.weekday] = [...(acc[cur.weekday] ?? []), cur];
      return acc;
    }, []);
  }
}
