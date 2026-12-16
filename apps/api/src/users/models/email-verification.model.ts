import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  Index,
  ForeignKey,
  BelongsTo,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';

import { User } from './user.model';

@Table({
  tableName: 'email_verifications',
  timestamps: true,
  underscored: true,
})
export class EmailVerification extends Model<
  EmailVerification,
  {
    userId: string;
    pendingEmail: string;
    otpHash: string;
    expiresAt: Date;
    attempts: number;
    maxAttempts: number;
    resendAvailableAt: Date;
    verifiedAt?: Date | null;
  }
> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => User)
  @AllowNull(false)
  @Index
  @Column(DataType.UUID)
  declare userId: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  declare pendingEmail: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  declare otpHash: string;

  @AllowNull(false)
  @Column(DataType.DATE)
  declare expiresAt: Date;

  @AllowNull(false)
  @Default(0)
  @Column(DataType.INTEGER)
  declare attempts: number;

  @AllowNull(false)
  @Default(5)
  @Column(DataType.INTEGER)
  declare maxAttempts: number;

  @AllowNull(false)
  @Column(DataType.DATE)
  declare resendAvailableAt: Date;

  @Column(DataType.DATE)
  declare verifiedAt: Date | null;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;

  @BelongsTo(() => User)
  declare user: User;
}
