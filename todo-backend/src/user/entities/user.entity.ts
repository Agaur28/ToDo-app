import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
} from 'typeorm';
import { TodoList } from 'src/todolists/todolists.entity';
import { ActivityLog } from 'src/activity-log/entities/activity-log.entity'; // Optional
import { ListUser } from 'src/list-user/entities/list-user.entity';
import { Exclude } from 'class-transformer';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  username: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude() // Exclude password from serialization
  password: string; // hashed

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // One-to-Many (User owns TodoLists)
  @OneToMany(() => TodoList, (List) => List.owner)
  todoLists: TodoList[];

  // Many-to-Many (User can access shared lists)
  @ManyToMany(() => TodoList, (todoList) => todoList.listUsers)
  sharedLists: TodoList[];

  // Optional: One-to-Many (User made activity logs)
  @OneToMany(() => ActivityLog, (log) => log.user)
  activityLogs: ActivityLog[];

  // src/user/entities/user.entity.ts
  @OneToMany(() => ListUser, (listUser) => listUser.user)
  listAccess: ListUser[];
}
