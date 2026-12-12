import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './entities/task.entity'; // or wherever your entity is
import { TodoList } from 'src/todolists/todolists.entity';
import { TodolistsModule } from 'src/todolists/todolists.module';
import { ActivityLogModule } from 'src/activity-log/activity-log.module';
@Module({
  imports: [
    TypeOrmModule.forFeature([Task, TodoList]),
    TodolistsModule,
    ActivityLogModule,
  ], // or [TaskRepository] if custom
  controllers: [TaskController],
  providers: [TaskService],
  exports: [TaskService], // Exporting TaskService and TypeOrmModule for use in other modules
})
export class TaskModule {}
