import { Test, TestingModule } from "@nestjs/testing";
import { ReportsController } from "../reports/reports.controller.js";
import { ReportsService } from "./reports.service.js";

describe("ReportsController", () => {
  let controller: ReportsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReportsController],
      providers: [
        {
          provide: ReportsService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<ReportsController>(ReportsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
