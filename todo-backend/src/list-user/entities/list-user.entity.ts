import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  Unique,
} from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { TodoList } from 'src/todolists/todolists.entity';

@Entity()
@Unique(['user', 'todoList']) // Ensures no duplicate sharing
export class ListUser {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.listAccess, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => TodoList, (list) => list.listUsers, {
    onDelete: 'CASCADE',
  })
  todoList: TodoList;

  @CreateDateColumn()
  grantedAt: Date;
}
