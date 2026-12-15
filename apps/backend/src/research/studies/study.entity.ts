import { Collection, quote } from "@mikro-orm/core";
import { Entity, ManyToMany, Property, Formula } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "../../common/entities/base.entity.js";
import { Participant } from "../participants/participant.entity.js";

@Entity()
export class Study extends BaseEntity {
  @Property()
  title!: string;

  @ManyToMany(() => Participant)
  participants = new Collection<Participant>(this);

  @Formula((cols) => quote`(select count(*) from study_participants where study_id = ${cols.id})`)
  participantsCount? = 0;
}
