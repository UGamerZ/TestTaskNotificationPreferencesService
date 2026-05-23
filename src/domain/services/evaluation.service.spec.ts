import { EvaluationService } from './evaluation.service';
import { Decision, NotificationType, Channel, Region } from '../enums';
import { UserPreferences } from '../entities/user-preferences.entity';
import { Preference } from '../values/preference.vo';
import { QuietHours } from '../values/quiet-hours.vo';
import { GlobalPolicy } from '../entities/global-policy.entity';

describe('EvaluationService', () => {
  let service: EvaluationService;

  beforeEach(() => {
    service = new EvaluationService();
  });

  const createUserPrefs = (prefs: Preference[], qh?: QuietHours) => 
    new UserPreferences('user-1', prefs, qh);

  it('should allow transaction email if not configured otherwise', () => {
    const userPrefs = createUserPrefs([
      new Preference(NotificationType.TRANSACTIONAL_EMAIL, Channel.EMAIL, true)
    ]);
    const result = service.evaluate({
      userPreferences: userPrefs,
      globalPolicies: [],
      notificationType: NotificationType.TRANSACTIONAL_EMAIL,
      channel: Channel.EMAIL,
      region: Region.RU,
      datetime: '2024-05-23T10:00:00Z',
    });
    expect(result.decision).toBe(Decision.ALLOW);
  });

  it('should deny if user disabled preference', () => {
    const userPrefs = createUserPrefs([
      new Preference(NotificationType.MARKETING_EMAIL, Channel.EMAIL, false)
    ]);
    const result = service.evaluate({
      userPreferences: userPrefs,
      globalPolicies: [],
      notificationType: NotificationType.MARKETING_EMAIL,
      channel: Channel.EMAIL,
      region: Region.RU,
      datetime: '2024-05-23T10:00:00Z',
    });
    expect(result.decision).toBe(Decision.DENY);
    expect(result.reason).toBe('blocked_by_user_preference');
  });

  it('should deny marketing push during quiet hours', () => {
    const qh = new QuietHours('22:00', '08:00', 'Europe/Moscow');
    const userPrefs = createUserPrefs([
      new Preference(NotificationType.MARKETING_PUSH, Channel.PUSH, true)
    ], qh);
    
    const result = service.evaluate({
      userPreferences: userPrefs,
      globalPolicies: [],
      notificationType: NotificationType.MARKETING_PUSH,
      channel: Channel.PUSH,
      region: Region.RU,
      datetime: '2024-05-23T23:00:00Z',
    });
    expect(result.decision).toBe(Decision.DENY);
    expect(result.reason).toBe('quiet_hours');
  });

  it('should allow transactional push during quiet hours', () => {
    const qh = new QuietHours('22:00', '08:00', 'Europe/Moscow');
    const userPrefs = createUserPrefs([
      new Preference(NotificationType.TRANSACTIONAL_PUSH, Channel.PUSH, true)
    ], qh);

    const result = service.evaluate({
      userPreferences: userPrefs,
      globalPolicies: [],
      notificationType: NotificationType.TRANSACTIONAL_PUSH,
      channel: Channel.PUSH,
      region: Region.RU,
      datetime: '2024-05-23T23:00:00Z',
    });
    expect(result.decision).toBe(Decision.ALLOW);
  });

  it('should deny if global policy blocks it', () => {
    const userPrefs = createUserPrefs([
      new Preference(NotificationType.MARKETING_SMS, Channel.SMS, true)
    ]);
    const policy = new GlobalPolicy('1', 'deny', 'GDPR', NotificationType.MARKETING_SMS, undefined, Region.EU);

    const result = service.evaluate({
      userPreferences: userPrefs,
      globalPolicies: [policy],
      notificationType: NotificationType.MARKETING_SMS,
      channel: Channel.SMS,
      region: Region.EU,
      datetime: '2024-05-23T10:00:00Z',
    });
    expect(result.decision).toBe(Decision.DENY);
    expect(result.reason).toContain('blocked_by_global_policy');
  });
});
