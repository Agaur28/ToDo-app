import { Injectable } from '@nestjs/common';
import { CreateActivityLogDto } from './dto/create-activity-log.dto';
import { UpdateActivityLogDto } from './dto/update-activity-log.dto';
import { NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';

@Injectable()
export class ActivityLogService {
  userRepository: Repository<any>;
  todoListRepository: Repository<any>;
  activityLogRepository: Repository<any>;
  create(_createActivityLogDto: CreateActivityLogDto) {
    return 'This action adds a new activityLog';
  }

  findAll() {
    return `This action returns all activityLog`;
  }

  findOne(id: number) {
    return `This action returns a #${id} activityLog`;
  }

  update(id: number, _updateActivityLogDto: UpdateActivityLogDto) {
    return `This action updates a #${id} activityLog`;
  }

  remove(id: number) {
    return `This action removes a #${id} activityLog`;
  }

  async logAction(dto: CreateActivityLogDto): Promise<any> {
    const user = await this.userRepository.findOneBy({ id: dto.userId });
    const list = await this.todoListRepository.findOneBy({
      id: dto.todoListId,
    });

    if (!user || !list) {
      throw new NotFoundException('User or Todo List not found');
    }

    const log = this.activityLogRepository.create({
      action: dto.action,
      user,
      todoList: list,
    });

    return this.activityLogRepository.save(log);
  }
}
