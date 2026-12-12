import { Module } from '@nestjs/common';
import { ActivityLogService } from './activity-log.service';
import { ActivityLogController } from './activity-log.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ActivityLog } from './entities/activity-log.entity';
import { TodoList } from 'src/todolists/todolists.entity';
@Module({
  imports: [TypeOrmModule.forFeature([ActivityLog, TodoList])],
  controllers: [ActivityLogController],
  providers: [ActivityLogService],
  exports: [ActivityLogService, TypeOrmModule],
})
export class ActivityLogModule {}
