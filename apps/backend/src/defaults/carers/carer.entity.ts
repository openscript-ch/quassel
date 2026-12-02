import { Collection, quote } from "@mikro-orm/core";
import { Entity, OneToMany, Property, ManyToOne, Formula, Check } from "@mikro-orm/decorators/legacy";
import { BaseEntity } from "../../common/entities/base.entity.js";
import type { Participant } from "../../research/participants/participant.entity.js";
import { Entry } from "../../research/entries/entry.entity.js";

@Entity()
export class Carer extends BaseEntity {
  @Property({ unique: true })
  name!: string;

  @Check<Carer>({ expression: (columns) => quote`${columns.color} ~* '^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$'` })
  @Property()
  color?: string;

  @ManyToOne()
  participant?: Participant;

  @OneToMany(() => Entry, (entry) => entry.carer)
  entries = new Collection<Entry>(this);

  @Formula((cols) => quote`(select count(*) from entry e where e.carer_id = ${cols.id})`, { lazy: true })
  entriesCount? = 0;
}
