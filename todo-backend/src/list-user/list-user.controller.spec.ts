import { Test, TestingModule } from '@nestjs/testing';
import { ListUserController } from './list-user.controller';
import { ListUserService } from './list-user.service';

describe('ListUserController', () => {
  let controller: ListUserController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ListUserController],
      providers: [ListUserService],
    }).compile();

    controller = module.get<ListUserController>(ListUserController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
