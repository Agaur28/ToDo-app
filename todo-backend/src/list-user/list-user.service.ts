import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateListUserDto } from './dto/create-list-user.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../user/entities/user.entity';
import { TodoList } from '../todolists/todolists.entity';
import { ListUser } from './entities/list-user.entity';
import { UpdateListUserDto } from './dto/update-list-user.dto';

@Injectable()
export class ListUserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(TodoList)
    private readonly listRepo: Repository<TodoList>,
    @InjectRepository(ListUser)
    private readonly listUserRepo: Repository<ListUser>,
  ) {}

  create(createListUserDto: CreateListUserDto) {
    return 'This action adds a new listUser';
  }

  findAll() {
    return `This action returns all listUser`;
  }

  findOne(id: number) {
    return `This action returns a #${id} listUser`;
  }

  update(id: number, updateListUserDto: UpdateListUserDto) {
    return `This action updates a #${id} listUser`;
  }

  remove(id: number) {
    return `This action removes a #${id} listUser`;
  }

  async addUserToList(dto: CreateListUserDto) {
    const user = await this.userRepo.findOneBy({ id: dto.userId });
    const list = await this.listRepo.findOneBy({ id: dto.todoListId });

    if (!user || !list) {
      throw new NotFoundException('User or List not found');
    }

    const link = this.listUserRepo.create({ user, todoList: list });
    return this.listUserRepo.save(link);
  }

  async shareListWithUser(listId: number, username: string) {
    const user = await this.userRepo.findOne({ where: { username } });
    if (!user) throw new NotFoundException('User not found');

    const list = await this.listRepo.findOne({ where: { id: listId } });
    if (!list) throw new NotFoundException('List not found');

    const alreadyShared = await this.listUserRepo.findOne({
      where: { user: { id: user.id }, todoList: { id: list.id } },
    });
    if (alreadyShared) return alreadyShared;

    const access = this.listUserRepo.create({ user, todoList: list });
    return this.listUserRepo.save(access);
  }

  async getListsForUser(userId: number): Promise<TodoList[]> {
    const access = await this.listUserRepo.find({
      where: { user: { id: userId } },
      relations: ['todoList'],
    });

    return access.map((entry) => entry.todoList);
  }
}
