import { Test, TestingModule } from "@nestjs/testing";
import { StudiesController } from "./studies.controller.js";
import { StudiesService } from "./studies.service.js";

describe("StudiesController", () => {
  let controller: StudiesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [StudiesController],
      providers: [
        {
          provide: StudiesService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<StudiesController>(StudiesController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
