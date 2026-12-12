import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { TodoList } from 'src/todolists/todolists.entity';

@Entity()
export class ActivityLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  action: string;

  @CreateDateColumn()
  timestamp: Date;

  @ManyToOne(() => User, (user) => user.activityLogs, { onDelete: 'SET NULL' })
  user: User;

  @ManyToOne(() => TodoList, (todoList) => todoList.activityLogs, {
    onDelete: 'CASCADE',
  })
  todoList: TodoList;
}
