import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AuthController } from '../common/auth/auth.controller';
import { AuthService } from '../common/auth/auth.service';

describe('Auth Smoke (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            login: jest.fn().mockResolvedValue({ accessToken: 'token-smoke' })
          }
        }
      ]
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('POST /auth/login returns token', async () => {
    await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@fractal.cl', password: 'Fractal123!' })
      .expect(201)
      .expect(({ body }) => {
        expect(body.accessToken).toBe('token-smoke');
      });
  });
});
