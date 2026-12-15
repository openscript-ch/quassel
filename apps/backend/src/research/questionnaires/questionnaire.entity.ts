import { Collection, quote } from "@mikro-orm/core";
import { Entity, OneToMany, Property, ManyToOne, Formula } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "../../common/entities/base.entity.js";
import type { Participant } from "../participants/participant.entity.js";
import { Entry } from "../entries/entry.entity.js";

@Entity()
export class Questionnaire extends BaseEntity {
  @Property()
  startedAt: Date;

  @Property()
  endedAt: Date;

  @Property()
  title: string;

  @Property({ columnType: "text" })
  remark?: string;

  @Property({ defaultRaw: "NOW()" })
  createdAt!: Date;

  @Property()
  completedAt?: Date;

  @ManyToOne()
  participant: Participant;

  @OneToMany(() => Entry, (entry) => entry.questionnaire)
  entries = new Collection<Entry>(this);

  @Formula((cols) => quote`(EXTRACT (EPOCH FROM ${cols.endedAt} - ${cols.startedAt}))::integer`)
  duration!: number;
}
