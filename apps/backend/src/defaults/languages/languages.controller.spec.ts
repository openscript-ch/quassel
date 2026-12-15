import { Test, TestingModule } from "@nestjs/testing";
import { LanguagesController } from "./languages.controller.js";
import { LanguagesService } from "./languages.service.js";

describe("LanguagesController", () => {
  let controller: LanguagesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LanguagesController],
      providers: [
        {
          provide: LanguagesService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<LanguagesController>(LanguagesController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
