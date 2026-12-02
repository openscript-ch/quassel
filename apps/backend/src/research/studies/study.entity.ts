import { Collection } from "@mikro-orm/core";
import { Entity, ManyToMany, Property, Formula } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "../../common/entities/base.entity.js";
import { Participant } from "../participants/participant.entity.js";

@Entity()
export class Study extends BaseEntity {
  @Property()
  title!: string;

  @ManyToMany(() => Participant)
  participants = new Collection<Participant>(this);

  @Formula((alias) => `(select count(*) from study_participants where study_id = ${alias}.id)`)
  participantsCount? = 0;
}
