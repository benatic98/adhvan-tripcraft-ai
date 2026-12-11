import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { QueryTypes, Sequelize } from 'sequelize';

interface LoginAttemptResult {
  failed_attempts: number;
  locked_until: Date | null;
}

@Injectable()
export class LoginAttemptsService {
  private readonly maxAttempts = 5;
  private readonly lockDurationMinutes = 15;

  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
  ) {}

  async isLocked(email: string): Promise<boolean> {
    const rows = await this.sequelize.query<LoginAttemptResult>(
      `
        SELECT failed_attempts, locked_until
        FROM login_attempts
        WHERE email = :email
        LIMIT 1
      `,
      {
        replacements: { email },
        type: QueryTypes.SELECT,
      },
    );

    if (rows.length === 0 || !rows[0].locked_until) {
      return false;
    }

    return new Date(rows[0].locked_until).getTime() > Date.now();
  }

  async recordFailure(email: string): Promise<void> {
    await this.sequelize.query(
      `
        INSERT INTO login_attempts (
          email,
          failed_attempts,
          last_attempt_at,
          locked_until,
          created_at,
          updated_at
        )
        VALUES (
          :email,
          1,
          NOW(),
          NULL,
          NOW(),
          NOW()
        )
        ON CONFLICT (email)
        DO UPDATE SET
          failed_attempts = CASE
            WHEN login_attempts.locked_until > NOW()
              THEN login_attempts.failed_attempts
            WHEN login_attempts.locked_until IS NOT NULL
              AND login_attempts.locked_until <= NOW()
              THEN 1
            ELSE login_attempts.failed_attempts + 1
          END,
          locked_until = CASE
            WHEN login_attempts.locked_until > NOW()
              THEN login_attempts.locked_until
            WHEN login_attempts.locked_until IS NOT NULL
              AND login_attempts.locked_until <= NOW()
              THEN NULL
            WHEN login_attempts.failed_attempts + 1 >= :maxAttempts
              THEN NOW() + (:lockMinutes * INTERVAL '1 minute')
            ELSE NULL
          END,
          last_attempt_at = NOW(),
          updated_at = NOW()
      `,
      {
        replacements: {
          email,
          maxAttempts: this.maxAttempts,
          lockMinutes: this.lockDurationMinutes,
        },
      },
    );
  }

  async resetAttempts(email: string): Promise<void> {
    await this.sequelize.query(
      `
        DELETE FROM login_attempts
        WHERE email = :email
      `,
      {
        replacements: { email },
      },
    );
  }
}
