import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectModel } from '@nestjs/sequelize';
import { fn, col, where, Op } from 'sequelize';
import * as bcrypt from 'bcryptjs';

import { User, UserRole } from './models/user.model';
import { AgenciesService } from '../agencies/agencies.service';

import { EmailVerification } from './models/email-verification.model';

import { ConfigService } from '@nestjs/config';
import { randomInt, createHmac } from 'crypto';

import { EmailService } from '../email/email.service';

export interface CreateUserInput {
  agencyId: string;
  fullName: string;
  email: string;
  password: string;
  role?: UserRole;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User)
    private readonly userModel: typeof User,

    @InjectModel(EmailVerification)
    private readonly emailVerificationModel: typeof EmailVerification,

    private readonly agenciesService: AgenciesService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
  ) {}

  private hashEmailOtp(userId: string, otp: string): string {
    const secret = this.configService.getOrThrow<string>('EMAIL_OTP_SECRET');

    return createHmac('sha256', secret)
      .update(`${userId}:${otp}`)
      .digest('hex');
  }

  private generateEmailOtp(): string {
    return randomInt(100000, 1000000).toString();
  }

  // Create a user with a securely hashed password
  async create(input: CreateUserInput) {
    const email = input.email.trim().toLowerCase();

    // Verify that the agency exists and is active
    const agency = await this.agenciesService.findById(input.agencyId);

    if (!agency.isActive) {
      throw new ConflictException('Agency is inactive');
    }

    // Check for an existing email (case-insensitive)
    const existingUser = await this.findByEmail(email);

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    // Hash the password before saving
    const passwordHash = await bcrypt.hash(input.password, 12);

    const user = await this.userModel.create({
      agencyId: input.agencyId,
      fullName: input.fullName.trim(),
      email,
      passwordHash,
      role: input.role ?? UserRole.AGENT,
    } as User);

    return this.toSafeUser(user);
  }

  // Internal lookup for authentication
  async findByEmail(email: string): Promise<User | null> {
    return this.userModel.findOne({
      where: where(fn('LOWER', col('email')), email.trim().toLowerCase()),
    });
  }

  // Retrieve a user without exposing the password hash
  async findById(id: string) {
    const user = await this.userModel.findByPk(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.toSafeUser(user);
  }

  async findAuthRecordById(id: string): Promise<User> {
    const user = await this.userModel.findByPk(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  // Retrieve users belonging to a specific agency
  async findByAgency(agencyId: string) {
    return this.userModel.findAll({
      where: {
        agencyId,
      },
      attributes: { exclude: ['passwordHash'] },
      order: [['createdAt', 'DESC']],
    });
  }

  // Update last successful login
  async updateLastLogin(userId: string): Promise<void> {
    const user = await this.userModel.findByPk(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await user.update({
      lastLoginAt: new Date(),
    });
  }

  // Return safe user details
  private toSafeUser(user: User) {
    return {
      id: user.id,
      agencyId: user.agencyId,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  // Retrieve agents belonging to a specific agency
  async findAgents(agencyId: string, page = 1, limit = 10, search?: string) {
    const safePage = Math.max(1, Math.floor(page) || 1);
    const safeLimit = Math.min(100, Math.max(1, Math.floor(limit) || 10));
    const offset = (safePage - 1) * safeLimit;

    const searchTerm = search?.trim();

    const result = await this.userModel.findAndCountAll({
      where: {
        agencyId,
        role: UserRole.AGENT,
        ...(searchTerm
          ? {
              [Op.or]: [
                { fullName: { [Op.iLike]: `%${searchTerm}%` } },
                { email: { [Op.iLike]: `%${searchTerm}%` } },
              ],
            }
          : {}),
      },
      attributes: { exclude: ['passwordHash'] },
      order: [['createdAt', 'DESC']],
      limit: safeLimit,
      offset,
    });

    return {
      data: result.rows,
      pagination: {
        total: result.count,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(result.count / safeLimit),
      },
    };
  }

  // Retrieve one agent belonging to a specific agency
  async findAgentById(agencyId: string, agentId: string) {
    const agent = await this.userModel.findOne({
      where: {
        id: agentId,
        agencyId,
        role: UserRole.AGENT,
      },
      attributes: { exclude: ['passwordHash'] },
    });

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    return this.toSafeUser(agent);
  }

  // Update an agent belonging to a specific agency
  async updateAgent(
    agencyId: string,
    agentId: string,
    input: { fullName?: string; email?: string },
  ) {
    const agent = await this.userModel.findOne({
      where: {
        id: agentId,
        agencyId,
        role: UserRole.AGENT,
      },
    });

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    const updates: { fullName?: string; email?: string } = {};

    if (input.fullName !== undefined) {
      const fullName = input.fullName.trim();

      if (!fullName) {
        throw new ConflictException('Agent name cannot be empty');
      }

      updates.fullName = fullName;
    }

    if (input.email !== undefined) {
      const email = input.email.trim().toLowerCase();

      const existingUser = await this.findByEmail(email);

      if (existingUser && existingUser.id !== agent.id) {
        throw new ConflictException('Email is already registered');
      }

      updates.email = email;
    }

    if (Object.keys(updates).length === 0) {
      throw new ConflictException('At least one field is required');
    }

    await agent.update(updates);

    return this.toSafeUser(agent);
  }

  // Activate or deactivate an agent
  async updateAgentStatus(
    agencyId: string,
    agentId: string,
    isActive: boolean,
  ) {
    const agent = await this.userModel.findOne({
      where: {
        id: agentId,
        agencyId,
        role: UserRole.AGENT,
      },
    });

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    // Avoid unnecessary session invalidation
    if (agent.isActive === isActive) {
      return this.toSafeUser(agent);
    }

    // Update status and invalidate existing sessions
    await agent.update({
      isActive,
      tokenVersion: agent.tokenVersion + 1,
    });

    return this.toSafeUser(agent);
  }

  async resetAgentPassword(
    agencyId: string,
    agentId: string,
    newPassword: string,
  ) {
    const agent = await this.userModel.findOne({
      where: {
        id: agentId,
        agencyId,
        role: UserRole.AGENT,
      },
    });

    if (!agent) {
      throw new NotFoundException('Agent not found');
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);

    await agent.update({
      passwordHash,
      tokenVersion: agent.tokenVersion + 1,
    });

    return this.toSafeUser(agent);
  }

  async updateMyProfile(
    userId: string,
    input: { fullName?: string; email?: string },
  ) {
    const user = await this.userModel.findByPk(userId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Email changes must use the OTP verification flow.
    if (input.email !== undefined) {
      throw new ConflictException('Email changes require OTP verification.');
    }

    const updates: { fullName?: string } = {};

    if (input.fullName !== undefined) {
      const fullName = input.fullName.trim();

      if (!fullName) {
        throw new ConflictException('Name cannot be empty');
      }

      updates.fullName = fullName;
    }

    if (Object.keys(updates).length === 0) {
      throw new ConflictException('At least one field is required');
    }

    await user.update(updates);

    return this.toSafeUser(user);
  }
}
