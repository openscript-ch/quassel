import { Test, TestingModule } from "@nestjs/testing";
import { UsersService } from "./users.service.js";
import { getRepositoryToken } from "@mikro-orm/nestjs";
import { User } from "./user.entity.js";
import { EntityManager } from "@mikro-orm/core";
import { MikroORM } from "@mikro-orm/postgresql";
import { TsMorphMetadataProvider } from "@mikro-orm/reflection";

const userArray = [
  {
    id: "1",
    email: "jessica@example.com",
    password: "$2a$10$dbae5sMC7oH0icr/rDto..iMqylCbkF5u6N4WyiUsO4v52cRpPnfW",
  },
  {
    id: "2",
    email: "aaron@example.com",
    password: "$2a$10$uupGsF.gs4iDGmnZbOzpN.OnM5p60Y3gmCMW17UEUwH.yaYZ/QSUK",
  },
];
const firstUser = userArray[0];
new MikroORM({
  dbName: ":memory:",
  entities: [User],
  metadataProvider: TsMorphMetadataProvider,
  metadataCache: { enabled: false },
});

describe("UsersService", () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: vi.fn().mockResolvedValue(userArray),
            findOneBy: vi.fn().mockResolvedValue(firstUser),
          },
        },
        {
          provide: EntityManager,
          useValue: {
            remove: vi.fn(),
            persist: vi.fn().mockImplementation((user: User) => {
              user.id = 3;
              return { flush: async () => user };
            }),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });

  describe("create()", () => {
    it("should successfully insert a user", async () => {
      const user = await service.create({
        email: "hans@example.com",
        password: "kanns-noch-immer",
      });

      expect(user.id).toBe(3);
      expect(user.email).toBe("hans@example.com");
    });
  });
});
