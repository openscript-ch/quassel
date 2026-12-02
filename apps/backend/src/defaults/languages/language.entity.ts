import { Collection, quote } from "@mikro-orm/core";
import { Entity, Property, ManyToOne, OneToMany, Formula } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "../../common/entities/base.entity.js";
import type { Participant } from "../../research/participants/participant.entity.js";
import { EntryLanguage } from "../../research/entry-languages/entry-language.entity.js";

@Entity()
export class Language extends BaseEntity {
  @Property()
  name!: string;

  @Property({ length: 50 })
  ietfBcp47?: string;

  @ManyToOne()
  participant?: Participant;

  @OneToMany(() => EntryLanguage, (entryLanguage) => entryLanguage.language)
  entryLanguages = new Collection<EntryLanguage>(this);

  @Formula((cols) => quote`(select count(*) from entry_language el where el.language_id = ${cols.id})`, { lazy: true })
  entryLanguagesCount? = 0;
}
