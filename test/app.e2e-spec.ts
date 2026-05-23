import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import * as request from 'supertest';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserPreferenceSchema, GlobalPolicySchema } from '../src/infrastructure/persistence/entities/schemas';
import { AppModule } from '../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqljs',
          location: ':memory:',
          autoSave: false,
          entities: [UserPreferenceSchema, GlobalPolicySchema],
          synchronize: true,
          dropSchema: true,
        }),
        AppModule,
      ],
    }).overrideModule(TypeOrmModule).useModule(TypeOrmModule.forRoot({
          type: 'sqljs',
          location: ':memory:',
          autoSave: false,
          entities: [UserPreferenceSchema, GlobalPolicySchema],
          synchronize: true,
          dropSchema: true,
    })).compile();

    app = moduleFixture.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI });
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/v1/notifications/evaluate (POST) - should deny marketing on quiet hours', async () => {
    await request(app.getHttpServer())
      .post('/v1/notifications/users/test-user/preferences')
      .send({
        quietHours: {
          start: '22:00',
          end: '08:00',
          timezone: 'UTC'
        }
      })
      .expect(201);

    const response = await request(app.getHttpServer())
      .post('/v1/notifications/evaluate')
      .send({
        userId: 'test-user',
        notificationType: 'marketing_email',
        channel: 'email',
        region: 'RU',
        datetime: '2024-01-01T23:00:00Z'
      })
      .expect(201);

    expect(response.body.decision).toBe('deny');
    expect(response.body.reason).toBe('quiet_hours');
  });

  it('/v1/notifications/users/:id/preferences (POST) - should block invalid quiet hours', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/notifications/users/test-user/preferences')
      .send({
        quietHours: {
          start: '99:99',
          end: '08:00',
          timezone: 'UTC'
        }
      })
      .expect(400);

    expect(response.body.error).toBe('InvalidQuietHoursException');
  });
});
