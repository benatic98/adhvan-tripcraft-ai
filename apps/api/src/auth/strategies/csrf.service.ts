import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';

@Injectable()
export class CsrfService {
  private readonly secret: string;

  constructor(private readonly configService: ConfigService) {
    this.secret = this.configService.getOrThrow<string>('CSRF_SECRET');
  }

  createToken(): string {
    const nonce = randomBytes(32).toString('hex');
    const signature = this.sign(nonce);

    return `${nonce}.${signature}`;
  }

  verifyToken(token: string): boolean {
    if (typeof token !== 'string') {
      return false;
    }

    const parts = token.split('.');

    if (parts.length !== 2) {
      return false;
    }

    const [nonce, signature] = parts;

    if (!/^[a-f0-9]{64}$/i.test(nonce) || !/^[a-f0-9]{64}$/i.test(signature)) {
      return false;
    }

    const expectedSignature = this.sign(nonce);

    const receivedBuffer = Buffer.from(signature, 'hex');
    const expectedBuffer = Buffer.from(expectedSignature, 'hex');

    return (
      receivedBuffer.length === expectedBuffer.length &&
      timingSafeEqual(receivedBuffer, expectedBuffer)
    );
  }

  private sign(nonce: string): string {
    return createHmac('sha256', this.secret).update(nonce).digest('hex');
  }
}
