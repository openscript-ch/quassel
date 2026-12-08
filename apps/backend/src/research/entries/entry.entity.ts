import { Cascade, Collection, Opt, quote } from "@mikro-orm/core";
import { Entity, ManyToOne, OneToMany, Property, Check } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "../../common/entities/base.entity.js";
import type { Carer } from "../../defaults/carers/carer.entity.js";
import { EntryLanguage } from "../entry-languages/entry-language.entity.js";
import type { Questionnaire } from "../questionnaires/questionnaire.entity.js";

@Entity()
export class Entry extends BaseEntity {
  @Property({ columnType: "time" })
  startedAt!: string;

  @Property({ columnType: "time" })
  endedAt!: string;

  /**
   * Sunday is 0 (like in JS)
   */
  @Property({ columnType: "smallint" })
  @Check<Entry>({ expression: (columns) => quote`${columns.weekday} >= 0 AND ${columns.weekday} < 7` })
  weekday!: number;

  @Property({ default: 1, columnType: "smallint" })
  @Check<Entry>({ expression: (columns) => quote`${columns.weeklyRecurring} >= 1` })
  weeklyRecurring!: number & Opt;

  @ManyToOne({ cascade: [Cascade.ALL], deleteRule: "cascade", updateRule: "cascade" })
  questionnaire!: Questionnaire;

  @ManyToOne()
  carer!: Carer;

  @OneToMany(() => EntryLanguage, (entryLanguage) => entryLanguage.entry, { orphanRemoval: true })
  entryLanguages = new Collection<EntryLanguage>(this);
}
