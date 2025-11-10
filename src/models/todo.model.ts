import {
  Table,
  Column,
  Model,
  DataType,
  ForeignKey,
  BelongsTo,
  Index,
} from 'sequelize-typescript';
import User from './user.model';

/**
 * Todo status enum
 */
export enum TodoStatus {
  PENDING = 'pending',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
}

/**
 * Todo priority enum
 */
export enum TodoPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
}

/**
 * Todo model attributes interface
 */
export interface TodoAttributes {
  id: string;
  title: string;
  description: string | null;
  status: TodoStatus;
  priority: TodoPriority;
  dueDate: Date | null;
  userId: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

/**
 * Todo model creation attributes
 */
export interface TodoCreationAttributes
  extends Omit<TodoAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> {}

/**
 * Todo model class
 */
@Table({
  tableName: 'todos',
  timestamps: true,
  paranoid: true,
  underscored: true,
  indexes: [
    {
      fields: ['user_id', 'status'],
    },
    {
      fields: ['user_id', 'priority'],
    },
    {
      fields: ['due_date'],
    },
  ],
})
export default class Todo extends Model<TodoAttributes, TodoCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Column({
    type: DataType.STRING(200),
    allowNull: false,
    validate: {
      len: {
        args: [1, 200],
        msg: 'Title must be between 1 and 200 characters',
      },
      notEmpty: {
        msg: 'Title cannot be empty',
      },
    },
  })
  declare title: string;

  @Column({
    type: DataType.TEXT,
    allowNull: true,
  })
  declare description: string | null;

  @Index
  @Column({
    type: DataType.ENUM(...Object.values(TodoStatus)),
    allowNull: false,
    defaultValue: TodoStatus.PENDING,
  })
  declare status: TodoStatus;

  @Index
  @Column({
    type: DataType.ENUM(...Object.values(TodoPriority)),
    allowNull: false,
    defaultValue: TodoPriority.MEDIUM,
  })
  declare priority: TodoPriority;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare dueDate: Date | null;

  @ForeignKey(() => User)
  @Index
  @Column({
    type: DataType.UUID,
    allowNull: false,
  })
  declare userId: string;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare createdAt: Date;

  @Column({
    type: DataType.DATE,
    allowNull: false,
    defaultValue: DataType.NOW,
  })
  declare updatedAt: Date;

  @Column({
    type: DataType.DATE,
    allowNull: true,
  })
  declare deletedAt: Date | null;

  /**
   * Associations
   */
  @BelongsTo(() => User)
  declare user: User;
}
