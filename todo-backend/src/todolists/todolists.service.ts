import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TodoList } from './todolists.entity';
import { Repository } from 'typeorm';
import { CreateTodolistDto } from './dto/create-todolist.dto';
import { UpdateTodolistDto } from './dto/update-todolist.dto';
import { User } from 'src/user/entities/user.entity';
import { ListUser } from 'src/list-user/entities/list-user.entity';
import { ForbiddenException } from '@nestjs/common/exceptions/forbidden.exception';
import { ActivityLogService } from 'src/activity-log/activity-log.service';
@Injectable()
export class TodolistsService {
  constructor(
    @InjectRepository(TodoList)
    private readonly todoListRepo: Repository<TodoList>,

    @InjectRepository(ListUser)
    private readonly listUserRepo: Repository<ListUser>,

    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly activityLogService: ActivityLogService,
  ) {}

  async create(
    dto: CreateTodolistDto & { ownerId: number },
  ): Promise<TodoList> {
    const { title, ownerId } = dto;

    // ✅ make sure ownerId is number
    const owner = await this.userRepo.findOne({
      where: { id: ownerId },
    });
    if (!owner) {
      throw new NotFoundException('Owner user not found');
    }

    const newList = this.todoListRepo.create({
      title,
      owner,
      listUsers: [],
    });

    const savedList = await this.todoListRepo.save(newList);

    // ✅ log the action after saving
    await this.activityLogService.logAction({
      action: `Created list: ${savedList.title}`,
      userId: ownerId,
      todoListId: savedList.id,
    });

    return savedList;
  }

  async findAllForUser(userId: number) {
    return this.todoListRepo.find({
      where: [
        { owner: { id: userId } }, // lists the user owns
        { listUsers: { user: { id: userId } } }, // lists shared with the user
      ],
      relations: ['owner', 'listUsers', 'listUsers.user', 'tasks'],
    });
  }

  async findOne(id: number): Promise<TodoList | null> {
    return this.todoListRepo.findOne({
      where: { id },
      relations: ['tasks', 'owner', 'listUsers', 'listUsers.user'],
    });
  }

  async addUserToList(listId: number, userId: number) {
    const existing = await this.listUserRepo.findOne({
      where: { todoList: { id: listId }, user: { id: userId } },
    });

    if (existing) return { message: 'User already has access' };

    const listUser = this.listUserRepo.create({
      todoList: { id: listId } as TodoList,
      user: { id: userId } as User,
    });

    return this.listUserRepo.save(listUser);
  }

  async update(
    id: number,
    dto: UpdateTodolistDto & { userId: number },
  ): Promise<TodoList> {
    const list = await this.findOne(id);
    if (!list) {
      throw new NotFoundException('Todo list not found');
    }

    Object.assign(list, dto);
    const updatedList = await this.todoListRepo.save(list);

    // ✅ log the update
    await this.activityLogService.logAction({
      action: `Updated list: ${updatedList.title}`,
      userId: dto.userId,
      todoListId: updatedList.id,
    });

    return updatedList;
  }

  async delete(id: number, userId: number): Promise<void> {
    const list = await this.todoListRepo.findOne({
      where: { id },
      relations: ['owner'],
    });

    if (!list) {
      throw new NotFoundException('Todo list not found');
    }

    if (list.owner.id !== userId) {
      throw new ForbiddenException('You are not allowed to delete this list');
    }

    await this.todoListRepo.delete(id);

    // ✅ log the deletion
    await this.activityLogService.logAction({
      action: `Deleted list: ${list.title}`,
      userId,
      todoListId: list.id,
    });
  }

  async userHasAccessToList(listId: number, userId: number): Promise<boolean> {
    const list = await this.todoListRepo.findOne({
      where: { id: listId },
      relations: ['owner', 'listUsers', 'listUsers.user'],
    });

    if (!list) return false;

    const isOwner = list.owner?.id === userId; // ✅ safe access
    const isSharedUser =
      list.listUsers?.some((lu) => lu.user?.id === userId) ?? false;

    return isOwner || isSharedUser;
  }

  async getCollaborators(listId: number) {
    const list = await this.todoListRepo.findOne({
      where: { id: listId },
      relations: ['listUsers', 'listUsers.user'],
    });

    if (!list) throw new NotFoundException('Todo list not found');

    // ✅ return plain user objects instead of ListUser
    return list.listUsers.map((lu) => lu.user);
  }

  async inviteByEmail(listId: number, email: string) {
    const user = await this.userRepo.findOne({ where: { email } });
    if (!user) throw new NotFoundException('User not found');

    return this.addUserToList(listId, user.id);
  }

  // async removeUserFromList(listId: number, userId: number) {
  //   const listUser = await this.listUserRepo.findOne({
  //     where: { todoList: { id: listId }, user: { id: userId } },
  //     relations: ['todoList', 'user'],
  //   });

  //   if (!listUser) throw new NotFoundException('User not in this list');

  //   await this.listUserRepo.remove(listUser);

  //   return { message: `User ${userId} removed from list ${listId}` };
  // }

  async removeUserFromList(
    listId: number,
    targetUserId: number,
    currentUserId: number,
  ) {
    // 1. Find the relationship, but ALSO fetch the todoList owner to check permissions
    const listUser = await this.listUserRepo.findOne({
      where: { todoList: { id: listId }, user: { id: targetUserId } },
      relations: ['todoList', 'todoList.owner', 'user'],
    });

    if (!listUser) throw new NotFoundException('User not in this list');

    // 2. SECURITY CHECK
    const listOwnerId = listUser.todoList.owner.id;

    // Allow if:
    // - The Requestor is the List Owner
    // - OR The Requestor is removing THEMSELVES (Leaving the list)
    if (currentUserId !== listOwnerId && currentUserId !== targetUserId) {
      throw new ForbiddenException(
        'You are not allowed to remove collaborators from this list',
      );
    }

    // 3. Remove the user
    await this.listUserRepo.remove(listUser);

    // 4. Log the action (Optional, but good for consistency)
    await this.activityLogService.logAction({
      action: `Removed collaborator ${targetUserId} from list`,
      userId: currentUserId,
      todoListId: listId,
    });

    return { message: `User ${targetUserId} removed from list ${listId}` };
  }
}
