// src/list-user/list-user.module.ts
import { Module } from '@nestjs/common';
import { ListUserService } from './list-user.service';
import { ListUserController } from './list-user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ListUser } from './entities/list-user.entity';
import { User } from '../user/entities/user.entity';
import { TodoList } from '../todolists/todolists.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ListUser, User, TodoList])],
  controllers: [ListUserController],
  providers: [ListUserService],
})
export class ListUserModule {}
