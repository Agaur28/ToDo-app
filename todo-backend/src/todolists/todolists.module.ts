// src/todolists/todolists.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TodolistsController } from './todolists.controller';
import { TodolistsService } from './todolists.service';
import { TodoList } from './todolists.entity';
import { ListUser } from 'src/list-user/entities/list-user.entity';
import { User } from 'src/user/entities/user.entity';
import { ActivityLog } from 'src/activity-log/entities/activity-log.entity';
import { UserModule } from 'src/user/user.module';
import { ActivityLogModule } from 'src/activity-log/activity-log.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([TodoList, ListUser, User, ActivityLog]),
    UserModule,
    ActivityLogModule,
  ],
  controllers: [TodolistsController],
  providers: [TodolistsService],
  exports: [TodolistsService, TypeOrmModule],
})
export class TodolistsModule {}
