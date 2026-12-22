import { Test, TestingModule } from "@nestjs/testing";
import { ParticipantsController } from "./participants.controller.js";
import { ParticipantsService } from "./participants.service.js";
import { QuestionnairesService } from "../questionnaires/questionnaires.service.js";
import { EntriesService } from "../entries/entries.service.js";

describe("ParticipantsController", () => {
  let controller: ParticipantsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ParticipantsController],
      providers: [
        {
          provide: ParticipantsService,
          useValue: {},
        },
        {
          provide: QuestionnairesService,
          useValue: {},
        },
        {
          provide: EntriesService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<ParticipantsController>(ParticipantsController);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });
});
