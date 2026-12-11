import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  HasMany,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';

import { User } from '../../users/models/user.model';

@Table({
  tableName: 'agencies',
  timestamps: true,
  underscored: true,
})
export class Agency extends Model<Agency> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING(200))
  declare name: string;

  @Column(DataType.STRING(255))
  declare email: string | null;

  @Column(DataType.STRING(20))
  declare phone: string | null;

  @Column(DataType.STRING(255))
  declare website: string | null;

  @Column(DataType.TEXT)
  declare logoUrl: string | null;

  @Column(DataType.TEXT)
  declare address: string | null;

  @Column(DataType.STRING(100))
  declare city: string | null;

  @Column(DataType.STRING(100))
  declare state: string | null;

  @Column(DataType.STRING(100))
  declare country: string | null;

  @AllowNull(false)
  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @HasMany(() => User)
  declare users: User[];
}
