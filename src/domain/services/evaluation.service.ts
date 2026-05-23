import { Injectable } from '@nestjs/common';
import { UserPreferences } from '../entities/user-preferences.entity';
import { GlobalPolicy } from '../entities/global-policy.entity';
import { Decision } from '../enums';

export interface EvaluationResult {
  decision: Decision;
  reason: string;
}

@Injectable()
export class EvaluationService {
  evaluate(params: {
    userPreferences: UserPreferences;
    globalPolicies: GlobalPolicy[];
    notificationType: string;
    channel: string;
    region: string;
    datetime: string;
  }): EvaluationResult {
    const { userPreferences, globalPolicies, notificationType, channel, region, datetime } = params;

    // 1. Прямой запрет на уровне системы (High priority)
    const policyBlock = globalPolicies.find(p => p.matches(notificationType, channel, region));
    if (policyBlock) {
      return { decision: Decision.DENY, reason: `blocked_by_global_policy: ${policyBlock.reason}` };
    }

    // 2. Пользовательские настройки (Explicit preference)
    const userPref = userPreferences.preferences.find(
      p => p.type === notificationType && p.channel === channel
    );
    if (userPref && !userPref.enabled) {
      return { decision: Decision.DENY, reason: 'blocked_by_user_preference' };
    }

    // 3. Контекстные ограничения (Quiet Hours)
    if (this.isQuietHoursViolation(userPreferences, notificationType, datetime)) {
      return { decision: Decision.DENY, reason: 'quiet_hours' };
    }

    return { decision: Decision.ALLOW, reason: 'allowed' };
  }

  private isQuietHoursViolation(prefs: UserPreferences, type: string, dt: string): boolean {
    if (!prefs.quietHours?.isWithin(dt)) return false;
    
    // Только некритичные уведомления блокируются в тихий час
    const isCritical = type.toLowerCase().includes('transactional') || 
                       type.toLowerCase().includes('security') || 
                       type.toLowerCase().includes('alert');
                       
    return !isCritical;
  }
}
