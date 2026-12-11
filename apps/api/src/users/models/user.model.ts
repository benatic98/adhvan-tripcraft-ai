import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';

import { Agency } from '../../agencies/models/agency.model';

export enum UserRole {
  ADMIN = 'ADMIN',
  AGENT = 'AGENT',
}

@Table({
  tableName: 'users',
  timestamps: true,
  underscored: true,
})
export class User extends Model<User> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => Agency)
  @AllowNull(false)
  @Column(DataType.UUID)
  declare agencyId: string;

  @AllowNull(false)
  @Column(DataType.STRING(150))
  declare fullName: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  declare email: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  declare passwordHash: string;

  @AllowNull(false)
  @Default(UserRole.AGENT)
  @Column(DataType.ENUM(...Object.values(UserRole)))
  declare role: UserRole;

  @AllowNull(false)
  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  @Column(DataType.DATE)
  declare lastLoginAt: Date | null;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @BelongsTo(() => Agency)
  declare agency: Agency;

  @AllowNull(false)
  @Default(0)
  @Column(DataType.INTEGER)
  declare tokenVersion: number;
}
