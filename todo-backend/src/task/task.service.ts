import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TodoList } from 'src/todolists/todolists.entity';
import { TodolistsService } from 'src/todolists/todolists.service';
import { ActivityLogService } from 'src/activity-log/activity-log.service';
@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private taskRepo: Repository<Task>,

    @InjectRepository(TodoList)
    private listRepo: Repository<TodoList>,

    private todolistsService: TodolistsService,
    private readonly activityLogService: ActivityLogService, // ✅ Add this
  ) {}

  async create(dto: CreateTaskDto & { userId: number }) {
    const list = await this.listRepo.findOneBy({ id: dto.listId });
    if (!list) throw new NotFoundException('TodoList not found');

    const task = this.taskRepo.create({
      title: dto.title,
      description: dto.description,
      isCompleted: dto.isCompleted ?? false,
      list: list,
    });

    const saved = await this.taskRepo.save(task);

    // ✅ Log activity
    await this.activityLogService.logAction({
      action: `Created task "${task.title}"`,
      userId: dto.userId,
      todoListId: list.id,
    });

    // 🔑 Return the task with its relations (so frontend can use it directly)
    return this.taskRepo.findOne({
      where: { id: saved.id },
      relations: ['list'],
    });
  }

  findAll() {
    return this.taskRepo.find({ relations: ['list'] });
  }

  findOne(id: number) {
    return this.taskRepo.findOne({ where: { id }, relations: ['list'] });
  }

  async update(id: number, dto: UpdateTaskDto & { userId: number }) {
    console.log('🔹 Update DTO received:', dto);

    const task = await this.taskRepo.findOne({
      where: { id },
      relations: ['list'],
    });
    if (!task) throw new NotFoundException('Task not found');

    Object.assign(task, dto);
    const updated = await this.taskRepo.save(task);

    // ✅ Log activity
    await this.activityLogService.logAction({
      action: `Updated task "${task.title}"`,
      userId: dto.userId,
      todoListId: task.list.id,
    });

    return updated;
  }

  async remove(id: number, userId: number) {
    const task = await this.taskRepo.findOne({
      where: { id },
      relations: ['list'],
    });
    if (!task) throw new NotFoundException('Task not found');

    await this.taskRepo.remove(task);

    // ✅ Log activity
    await this.activityLogService.logAction({
      action: `Deleted task "${task.title}"`,
      userId,
      todoListId: task.list.id,
    });

    return { success: true };
  }

  // ✅ FIXED & IMPLEMENTED METHOD
  async findOneWithAccessCheck(taskId: number, userId: number): Promise<Task> {
    const task = await this.taskRepo.findOne({
      where: { id: taskId },
      relations: [
        'list',
        'list.owner',
        'list.listUsers',
        'list.listUsers.user',
      ],
    });

    if (!task || !task.list) {
      throw new NotFoundException('Task or related TodoList not found');
    }

    const hasAccess = await this.todolistsService.userHasAccessToList(
      task.list.id,
      userId,
    );

    if (!hasAccess) {
      throw new ForbiddenException('Access denied to this list');
    }

    return task;
  }
}
