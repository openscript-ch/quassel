import { EntityRepository, FilterQuery } from "@mikro-orm/core";
import { InjectRepository } from "@mikro-orm/nestjs";
import { Injectable } from "@nestjs/common";
import { EntryCreationDto, EntryTemplateDto, EntryUpdateDto } from "./entry.dto.js";
import { Entry } from "./entry.entity.js";
import { EntityManager, raw } from "@mikro-orm/postgresql";
import { instanceToPlain } from "class-transformer";

@Injectable()
export class EntriesService {
  constructor(
    @InjectRepository(Entry)
    private readonly entryRepository: EntityRepository<Entry>,
    private readonly em: EntityManager
  ) {}

  async create({ weekday, ...rest }: EntryCreationDto) {
    const entries = weekday.map((w) => {
      const entry = new Entry();
      const payload = instanceToPlain({ ...rest, weekday: w });

      entry.assign(payload, { em: this.em, ignoreUndefined: true });

      this.em.persist(entry);
      return entry;
    });

    await this.em.flush();

    return entries.map((entries) => entries.toObject().id);
  }

  async findAll() {
    return (await this.entryRepository.findAll({ populate: ["entryLanguages"] })).map((entry) => entry.toObject());
  }

  async findOne(id: number) {
    return (await this.entryRepository.findOneOrFail(id, { populate: ["entryLanguages"] })).toObject();
  }

  async findBy(filter: FilterQuery<Entry>) {
    return (await this.entryRepository.findOneOrFail(filter, { populate: ["entryLanguages"] })).toObject();
  }

  async findTemplatesForParticipant(participantId: number): Promise<EntryTemplateDto[]> {
    const uniqueEntryGroups = this.em
      .createQueryBuilder(Entry, "e")
      .select("e.id")
      .distinctOn(raw("array_agg(ARRAY[el.language_id, el.ratio, e.carer_id] ORDER BY el.language_id)"))
      .join("e.entryLanguages", "el")
      .join("e.questionnaire", "q")
      .where({ "q.participant": participantId })
      .groupBy("e.id");

    const populatedUniqueEntries = await this.em
      .createQueryBuilder(Entry, "e")
      .select("*")
      .joinAndSelect("e.entryLanguages", "el")
      .joinAndSelect("e.carer", "c")
      .joinAndSelect("el.language", "l")
      .where({ id: { $in: uniqueEntryGroups } })
      .getResultList();

    return populatedUniqueEntries.map((entry) => {
      const { entryLanguages, carer } = entry.toObject();
      return { entryLanguages, carer: { ...carer } };
    });
  }

  async update(id: number, entryMutationDto: EntryUpdateDto) {
    const entry = await this.entryRepository.findOneOrFail(id, { populate: ["entryLanguages"] });

    const payload = instanceToPlain(entryMutationDto);
    entry.assign(payload);

    await this.em.persist(entry).flush();

    return entry.toObject();
  }

  remove(id: number) {
    return this.em.remove(this.entryRepository.getReference(id)).flush();
  }

  removeAllFromQuestionnaire(questionnaireId: number) {
    return this.entryRepository.nativeDelete({ questionnaire: questionnaireId });
  }
}
