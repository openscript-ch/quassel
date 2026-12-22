import { Test, TestingModule } from "@nestjs/testing";
import { EntriesService } from "./entries.service.js";
import { getRepositoryToken } from "@mikro-orm/nestjs";
import { Entry } from "./entry.entity.js";
import { EntityManager } from "@mikro-orm/postgresql";

describe("EntriesService", () => {
  let service: EntriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EntriesService,
        {
          provide: getRepositoryToken(Entry),
          useValue: {},
        },
        {
          provide: EntityManager,
          useValue: {},
        },
      ],
    }).compile();

    service = module.get<EntriesService>(EntriesService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
