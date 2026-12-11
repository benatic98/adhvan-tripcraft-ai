import { Controller, Get, HttpException, HttpStatus } from '@nestjs/common';
import { InjectConnection } from '@nestjs/sequelize';
import { ConfigService } from '@nestjs/config';
import { Sequelize } from 'sequelize-typescript';
import axios from 'axios';

@Controller('api/health')
export class HealthController {
  constructor(
    @InjectConnection()
    private readonly sequelize: Sequelize,
    private readonly configService: ConfigService,
  ) {}

  @Get()
  async checkHealth() {
    const results = {
      backend: 'up',
      database: 'unknown',
      ollama: 'unknown',
    };

    // Check PostgreSQL
    try {
      await this.sequelize.authenticate();
      results.database = 'connected';
    } catch {
      results.database = 'disconnected';
    }

    // Check Ollama
    try {
      const ollamaUrl =
        this.configService.getOrThrow<string>('OLLAMA_BASE_URL');

      await axios.get(`${ollamaUrl}/api/tags`, {
        timeout: 3000,
      });

      results.ollama = 'connected';
    } catch {
      results.ollama = 'disconnected';
    }

    const isHealthy =
      results.database === 'connected' && results.ollama === 'connected';

    if (!isHealthy) {
      throw new HttpException(
        {
          status: 'unhealthy',
          services: results,
        },
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }

    return {
      status: 'healthy',
      application: 'TripCraft AI',
      services: results,
      timestamp: new Date().toISOString(),
    };
  }
}
