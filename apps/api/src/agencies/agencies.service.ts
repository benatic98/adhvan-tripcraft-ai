import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';

import { Agency } from './models/agency.model';
import { UpdateAgencyDto } from './dto/update-agency.dto';

export interface CreateAgencyInput {
  name: string;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
}

@Injectable()
export class AgenciesService {
  constructor(
    @InjectModel(Agency)
    private readonly agencyModel: typeof Agency,
  ) {}

  async create(input: CreateAgencyInput): Promise<Agency> {
    return this.agencyModel.create(input as Agency);
  }

  async findById(id: string): Promise<Agency> {
    const agency = await this.agencyModel.findByPk(id);

    if (!agency) {
      throw new NotFoundException('Agency not found');
    }

    return agency;
  }

  async findForUser(agencyId: string): Promise<Agency> {
    return this.findById(agencyId);
  }

  async updateForUser(
    agencyId: string,
    input: UpdateAgencyDto,
  ): Promise<Agency> {
    const agency = await this.findById(agencyId);

    await agency.update(input);

    return agency;
  }

  async findActive(): Promise<Agency[]> {
    return this.agencyModel.findAll({
      where: { isActive: true },
      order: [['createdAt', 'DESC']],
    });
  }
}
