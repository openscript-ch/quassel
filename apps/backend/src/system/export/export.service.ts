import { Injectable } from "@nestjs/common";
import { exec } from "node:child_process";
import { promisify } from "node:util";
import { ConfigService } from "../../config/config.service.js";
import { EntityManager, sql } from "@mikro-orm/postgresql";
import { Entry } from "../../research/entries/entry.entity.js";

const execPromise = promisify(exec);

@Injectable()
export class ExportService {
  constructor(
    private readonly configService: ConfigService,
    private readonly em: EntityManager
  ) {}

  async fullDatabaseDump() {
    const user = this.configService.get("database.user");
    const database = this.configService.get("database.name");
    const password = this.configService.get("database.password");
    const host = this.configService.get("database.host");
    const port = this.configService.get("database.port");

    const command = `PGPASSWORD=${password} pg_dump -U ${user} -h ${host} -p ${port} ${database}`;

    return this.executeCommand(command);
  }

  async csvExport(studyId?: number) {
    const user = this.configService.get("database.user");
    const database = this.configService.get("database.name");
    const password = this.configService.get("database.password");
    const host = this.configService.get("database.host");
    const port = this.configService.get("database.port");

    const query = this.em
      .createQueryBuilder(Entry, "entry")
      .select([
        "*",
        sql.ref("carer.name").as("carer_name"),
        sql.ref("entryLanguages.ratio"),
        sql.ref("language.id").as("language_id"),
        sql.ref("language.name").as("language_name"),
        sql.ref("questionnaire.title").as("questionnaire_title"),
        sql.ref("questionnaire.started_at").as("questionnaire_started_at"),
        sql.ref("questionnaire.ended_at").as("questionnaire_ended_at"),
        sql.ref("questionnaire.created_at").as("questionnaire_created_at"),
        sql.ref("questionnaire.completed_at").as("questionnaire_completed_at"),
        sql.ref("questionnaire.remark").as("questionnaire_remark"),
        sql.ref("participant.id").as("participant_id"),
        sql.ref("participant.birthday"),
      ])
      .distinct()
      .join("carer", "carer")
      .join("entryLanguages", "entryLanguages")
      .join("entryLanguages.language", "language")
      .join("entry.questionnaire", "questionnaire")
      .join("questionnaire.participant", "participant")
      .where({ questionnaire: { participant: { studies: { $some: { id: studyId } } } } })
      .getFormattedQuery();

    const copyCommand = `COPY (${query}) TO STDOUT WITH CSV HEADER DELIMITER ',';`;

    const command = `PGPASSWORD=${password} psql -U ${user} -h ${host} -p ${port} -d ${database} -c "${copyCommand}"`;

    return this.executeCommand(command);
  }

  private async executeCommand(command: string) {
    try {
      const { stdout, stderr } = await execPromise(command, { maxBuffer: this.configService.get("executionMaxBuffer") });
      if (stderr) throw new Error(stderr);

      return stdout;
    } catch (error) {
      throw new Error(`Database dump failed: ${error.message}`, { cause: error });
    }
  }
}
