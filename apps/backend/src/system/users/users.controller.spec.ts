import { Test, TestingModule } from "@nestjs/testing";
import { UsersController } from "./users.controller.js";
import { UserCreationDto } from "./user.dto.js";
import { UsersService } from "./users.service.js";

const createUserDto: UserCreationDto = {
  email: "hans@example.com",
  password: "kanns-noch-immer",
};

describe("UsersController", () => {
  let controller: UsersController;
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        {
          provide: UsersService,
          useValue: {
            create: vi.fn().mockImplementation((user: UserCreationDto) => Promise.resolve({ id: "3", ...user })),
            findAll: vi.fn().mockResolvedValue([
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
            ]),
            findOne: vi.fn().mockImplementation((id: string) =>
              Promise.resolve({
                email: "jessica@example.com",
                password: "$2a$10$dbae5sMC7oH0icr/rDto..iMqylCbkF5u6N4WyiUsO4v52cRpPnfW",
                id,
              })
            ),
            update: vi.fn().mockImplementation((id: string, user: UserCreationDto) => {
              return Promise.resolve({ id, ...user });
            }),
            remove: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it("should be defined", () => {
    expect(controller).toBeDefined();
  });

  describe("create()", () => {
    it("should create a user", async () => {
      await expect(controller.create(createUserDto)).resolves.toEqual({
        id: "3",
        ...createUserDto,
      });
      expect(service.create).toHaveBeenCalledWith(createUserDto);
    });
  });
});
