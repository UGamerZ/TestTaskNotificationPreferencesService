import { Controller, Get, Post, Body, Param, Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import { PreferencesService } from './domain/services/preferences.service';
import { EvaluationService } from './domain/services/evaluation.service';
import { PoliciesService } from './domain/services/policies.service';
import { UpdateUserPreferencesDto, EvaluateNotificationDto } from './application/dtos';
import { Preference } from './domain/values/preference.vo';
import { QuietHours } from './domain/values/quiet-hours.vo';

@Controller({ path: 'notifications', version: '1' })
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(
    private readonly preferencesService: PreferencesService,
    private readonly evaluationService: EvaluationService,
    private readonly policiesService: PoliciesService,
  ) {}

  @Get('users/:id/preferences')
  async getPreferences(@Param('id') userId: string) {
    const prefs = await this.preferencesService.getPreferences(userId);
    return {
      userId: prefs.userId,
      preferences: prefs.preferences,
      quietHours: prefs.quietHours,
    };
  }

  @Post('users/:id/preferences')
  async updatePreferences(@Param('id') userId: string, @Body() dto: UpdateUserPreferencesDto) {
    const updated = await this.preferencesService.updatePreferences(userId, dto);
    return updated;
  }

  @Post('evaluate')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async evaluate(@Body() dto: EvaluateNotificationDto) {
    const userPreferences = await this.preferencesService.getPreferences(dto.userId);
    const globalPolicies = await this.policiesService.getPolicies();

    const result = this.evaluationService.evaluate({
      userPreferences,
      globalPolicies,
      notificationType: dto.notificationType,
      channel: dto.channel,
      region: dto.region,
      datetime: dto.datetime,
    });

    return result;
  }
}
