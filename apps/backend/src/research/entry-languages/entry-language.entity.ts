import { Cascade, quote } from "@mikro-orm/core";
import { Entity, ManyToOne, Property, Check } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "../../common/entities/base.entity.js";
import type { Language } from "../../defaults/languages/language.entity.js";
import type { Entry } from "../entries/entry.entity.js";

@Entity()
export class EntryLanguage extends BaseEntity {
  @Property({ columnType: "smallint" })
  @Check<EntryLanguage>({ expression: (columns) => quote`${columns.ratio} > 0 AND ${columns.ratio} <= 100` })
  ratio!: number;

  @ManyToOne()
  language!: Language;

  @ManyToOne({ cascade: [Cascade.ALL], deleteRule: "cascade", updateRule: "cascade" })
  entry!: Entry;
}
