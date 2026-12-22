import { BadRequestException, Controller, Get, Query, Response } from "@nestjs/common";
import { ApiOperation, ApiQuery, ApiResponse } from "@nestjs/swagger";
import { FastifyReply } from "fastify";
import { ReportsService } from "./reports.service.js";

@Controller("reports")
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @ApiQuery({ name: "studyId", required: true })
  @ApiQuery({ name: "lastPeriod", required: false })
  @ApiQuery({ name: "cutoffDate", required: false })
  @ApiOperation({ summary: "Offers the backends data for download" })
  @ApiResponse({
    status: 200,
    description: "Report file",
    content: {
      "text/csv": {
        schema: { type: "string", format: "binary" },
      },
    },
    headers: {
      "Content-Disposition": {
        description: "Report",
        schema: { type: "string", example: 'attachment; filename="quassel-study-700-report-01-01-01_15-12.csv"' },
      },
    },
  })
  async get(
    @Response() res: FastifyReply,
    @Query("studyId") studyId: string,
    @Query("lastPeriod") lastPeriod?: boolean,
    @Query("cutoffDate") cutoffDate?: string
  ) {
    if (lastPeriod !== undefined && cutoffDate !== undefined) {
      throw new BadRequestException("Define either a cutoff date or select the last period");
    }

    try {
      const data = await this.reportsService.evaluatedLanguageExposure(+studyId, { cutoffDate, lastPeriod });

      const buffer = Buffer.from(data, "utf-8");
      const dateTime = new Date().toISOString().replace(/:/g, "-").replace("T", "_").replace(/\..+/, "");

      let filename = `quassel-study-${studyId}-report-${dateTime}`;

      if (lastPeriod) {
        filename += "-last-period";
      } else if (cutoffDate) {
        filename += `-cutoff-date-${cutoffDate}`;
      }

      res.header("Content-Disposition", `attachment; filename="${filename}.csv"`);
      res.header("Content-Type", "text/csv");
      res.header("Content-Length", buffer.byteLength.toString());
      res.send(buffer);
    } catch (error) {
      res.status(500).send(error.message);
    }
  }
}
