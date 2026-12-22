import { BaseEntity, Collection } from "@mikro-orm/core";
import { Entity, OneToMany, Property, ManyToMany, PrimaryKey } from "@mikro-orm/decorators/legacy";
import { Carer } from "../../defaults/carers/carer.entity.js";
import { Language } from "../../defaults/languages/language.entity.js";
import { Questionnaire } from "../questionnaires/questionnaire.entity.js";
import { Study } from "../studies/study.entity.js";

@Entity()
export class Participant extends BaseEntity {
  @PrimaryKey({ columnType: "bigint" })
  id!: number;

  @Property()
  birthday?: Date;

  @OneToMany(() => Questionnaire, (questionnaire) => questionnaire.participant)
  questionnaires = new Collection<Questionnaire>(this);

  @OneToMany(() => Carer, (carer) => carer.participant)
  carers = new Collection<Carer>(this);

  @OneToMany(() => Language, (language) => language.participant)
  languages = new Collection<Language>(this);

  @ManyToMany(() => Study, (study) => study.participants)
  studies = new Collection<Study>(this);
}
