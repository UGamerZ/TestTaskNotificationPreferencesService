import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { EvaluationService } from './domain/services/evaluation.service';
import { PreferencesService } from './domain/services/preferences.service';
import { PoliciesService } from './domain/services/policies.service';
import { UserPreferenceSchema, GlobalPolicySchema } from './infrastructure/persistence/entities/schemas';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => {
        const isTest = config.get<string>('NODE_ENV') === 'test';
        if (isTest) {
          return {
            type: 'sqljs',
            location: ':memory:',
            autoSave: false,
            entities: [UserPreferenceSchema, GlobalPolicySchema],
            synchronize: true,
            dropSchema: true,
          };
        }
        return {
          type: 'postgres',
          host: config.get<string>('DB_HOST', 'localhost'),
          port: config.get<number>('DB_PORT', 5432),
          username: config.get<string>('DB_USER', 'postgres'),
          password: config.get<string>('DB_PASS', 'postgres'),
          database: config.get<string>('DB_NAME', 'notification_db'),
          entities: [UserPreferenceSchema, GlobalPolicySchema],
          synchronize: true,
        };
      },
      inject: [ConfigService],
    }),
    TypeOrmModule.forFeature([UserPreferenceSchema, GlobalPolicySchema]),
  ],
  controllers: [AppController],
  providers: [EvaluationService, PreferencesService, PoliciesService],
})
export class AppModule {}
