import { BaseEntity as SuperBaseEntity } from "@mikro-orm/core";
import { PrimaryKey } from "@mikro-orm/decorators/legacy";

export abstract class BaseEntity extends SuperBaseEntity {
  @PrimaryKey({ columnType: "serial", autoincrement: true })
  id!: number;
}
