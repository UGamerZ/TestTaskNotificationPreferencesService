import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserPreferenceSchema, PreferenceData, QuietHoursData } from '../../infrastructure/persistence/entities/schemas';
import { NotificationType, Channel } from '../enums';
import { UserPreferences } from '../entities/user-preferences.entity';
import { Preference } from '../values/preference.vo';
import { QuietHours } from '../values/quiet-hours.vo';
import { UpdateUserPreferencesDto } from '../../application/dtos';

@Injectable()
export class PreferencesService {
  private readonly logger = new Logger(PreferencesService.name);

  constructor(
    @InjectRepository(UserPreferenceSchema)
    private readonly repo: Repository<UserPreferenceSchema>,
  ) {}

  private getDefaultPreferences(): Preference[] {
    return [
      new Preference(NotificationType.MARKETING_EMAIL, Channel.EMAIL, false),
      new Preference(NotificationType.MARKETING_SMS, Channel.SMS, false),
      new Preference(NotificationType.MARKETING_PUSH, Channel.PUSH, false),
    ];
  }

  async getPreferences(userId: string): Promise<UserPreferences> {
    const data = await this.repo.findOneBy({ userId });
    
    if (!data) {
      return new UserPreferences(userId, this.getDefaultPreferences());
    }

    return new UserPreferences(
      data.userId,
      data.preferences.map((p: any) => new Preference(p.type, p.channel, p.enabled)),
      data.quietHours ? new QuietHours(data.quietHours.start, data.quietHours.end, data.quietHours.timezone) : undefined
    );
  }

  async updatePreferences(
    userId: string, 
    dto: UpdateUserPreferencesDto
  ): Promise<UserPreferences> {
    const domainEntity = await this.getPreferences(userId);

    if (dto.preferences) {
      dto.preferences.forEach(p => {
        domainEntity.updatePreference(new Preference(p.type, p.channel, p.enabled));
      });
    }

    if (dto.quietHours) {
      domainEntity.setQuietHours(
        new QuietHours(dto.quietHours.start, dto.quietHours.end, dto.quietHours.timezone)
      );
    }

    await this.repo.save({
      userId: domainEntity.userId,
      preferences: domainEntity.preferences as unknown as PreferenceData[],
      quietHours: domainEntity.quietHours as unknown as QuietHoursData,
    });

    this.logger.log(`User ${userId} preferences updated`);
    return domainEntity;
  }
}
