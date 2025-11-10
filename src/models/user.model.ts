import {
  Table,
  Column,
  Model,
  DataType,
  HasMany,
  BeforeCreate,
  BeforeUpdate,
  Index,
} from 'sequelize-typescript';
import bcrypt from 'bcrypt';
import Todo from './todo.model';

/**
 * User model attributes interface
 */
export interface UserAttributes {
  id: string;
  email: string;
  password: string;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

/**
 * User model creation attributes
 */
export interface UserCreationAttributes
  extends Omit<UserAttributes, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> {}

/**
 * User model class
 */
@Table({
  tableName: 'users',
  timestamps: true,
  paranoid: true,
  underscored: true,
})
export default class User extends Model<UserAttributes, UserCreationAttributes> {
  @Column({
    type: DataType.UUID,
    defaultValue: DataType.UUIDV4,
    primaryKey: true,
  })
  declare id: string;

  @Index
  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    unique: true,
    validate: {
      isEmail: {
        msg: 'Must be a valid email address',
      },
    },
  })
  declare email: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
    validate: {
      len: {
        args: [6, 255],
        msg: 'Password must be between 6 and 255 characters',
      },
    },
  })
  declare password: string;

  @Column({
    type: DataType.STRING(200),
    allowNull: false,
    validate: {
      len: {
        args: [1, 200],
        msg: 'Name must be between 1 and 200 characters',
      },
    },
  })
  declare name: string;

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
  @HasMany(() => Todo)
  declare todos: Todo[];

  /**
   * Hash password before creating user
   */
  @BeforeCreate
  static async hashPasswordBeforeCreate(user: User) {
    if (user.password) {
      user.password = await bcrypt.hash(user.password, 10);
    }
  }

  /**
   * Hash password before updating user
   */
  @BeforeUpdate
  static async hashPasswordBeforeUpdate(user: User) {
    if (user.changed('password') && user.password) {
      user.password = await bcrypt.hash(user.password, 10);
    }
  }

  /**
   * Compare password with hashed password
   */
  async comparePassword(candidatePassword: string): Promise<boolean> {
    return bcrypt.compare(candidatePassword, this.password);
  }

  /**
   * Convert to JSON (exclude password)
   */
  toJSON(): Omit<UserAttributes, 'password'> {
    const values = { ...this.get() } as UserAttributes;
    delete (values as Partial<UserAttributes>).password;
    return values;
  }
}
