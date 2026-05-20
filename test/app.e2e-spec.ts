import type { Server } from 'node:http';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { ApiExceptionFilter } from '../src/common/filters/http-exception.filter';
import { TransformResponseInterceptor } from '../src/common/interceptors/transform-response.interceptor';

type ApiEnvelope<T = unknown> = {
  status: string;
  message: string;
  data: T | null;
};

const runE2e = process.env.RUN_E2E === '1' ? describe : describe.skip;

/** برای اجرا: PostgreSQL زنده و `RUN_E2E=1 npm run test:e2e` */
runE2e('Analytics API (e2e)', () => {
  let app: INestApplication;
  let server: Server;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalInterceptors(new TransformResponseInterceptor());
    app.useGlobalFilters(new ApiExceptionFilter());
    await app.init();
    server = app.getHttpServer() as Server;
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/analytics/summary — شکل استاندارد پاسخ', async () => {
    const res = await request(server).get('/api/analytics/summary');
    expect(res.status).toBe(200);
    const body = res.body as ApiEnvelope;
    expect(body.status).toBe('success');
    expect(body.message).toBeDefined();
    expect(body.data).toBeDefined();
  });

  it('GET /api/analytics/activities — پارامتر غیرمجاز', async () => {
    const res = await request(server).get(
      '/api/analytics/activities?unknownQuery=1',
    );
    expect(res.status).toBe(400);
    const body = res.body as ApiEnvelope;
    expect(body.status).toBe('error');
  });

  it('GET /api/analytics/activities — page نامعتبر', async () => {
    const res = await request(server).get('/api/analytics/activities?page=0');
    expect(res.status).toBe(400);
    const body = res.body as ApiEnvelope;
    expect(body.status).toBe('error');
  });
});
