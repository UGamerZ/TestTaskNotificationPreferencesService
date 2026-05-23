import { IsString, IsArray, IsOptional, ValidateNested, IsEnum, IsISO8601, IsBoolean, Matches } from 'class-validator';
import { Type } from 'class-transformer';
import { NotificationType, Channel, Region } from '../../domain/enums';

export class UpdatePreferenceDto {
  @IsEnum(NotificationType)
  type!: NotificationType;

  @IsEnum(Channel)
  channel!: Channel;

  @IsBoolean()
  enabled!: boolean;
}

export class QuietHoursDto {
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'start must be in HH:mm format' })
  start!: string;

  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, { message: 'end must be in HH:mm format' })
  end!: string;

  @IsString()
  timezone!: string;
}

export class UpdateUserPreferencesDto {
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => UpdatePreferenceDto)
  preferences?: UpdatePreferenceDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => QuietHoursDto)
  quietHours?: QuietHoursDto;
}

export class EvaluateNotificationDto {
  @IsString()
  userId!: string;

  @IsEnum(NotificationType)
  notificationType!: NotificationType;

  @IsEnum(Channel)
  channel!: Channel;

  @IsEnum(Region)
  region!: Region;

  @IsISO8601()
  datetime!: string;
}
