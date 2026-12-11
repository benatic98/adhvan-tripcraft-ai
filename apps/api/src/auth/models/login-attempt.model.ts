import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';

@Table({
  tableName: 'login_attempts',
  timestamps: true,
  underscored: true,
})
export class LoginAttempt extends Model<LoginAttempt> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING(255))
  declare email: string;

  @AllowNull(false)
  @Default(0)
  @Column(DataType.INTEGER)
  declare failedAttempts: number;

  @AllowNull(true)
  @Column(DataType.DATE)
  declare lockedUntil: Date | null;

  @AllowNull(true)
  @Column(DataType.DATE)
  declare lastAttemptAt: Date | null;

  @CreatedAt
  declare createdAt: Date;

  @UpdatedAt
  declare updatedAt: Date;
}
