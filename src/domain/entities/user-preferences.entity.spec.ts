import { UserPreferences } from './user-preferences.entity';
import { Preference } from '../values/preference.vo';
import { NotificationType, Channel } from '../enums';

describe('UserPreferences Entity', () => {
  it('should implement idempotent updates', () => {
    const entity = new UserPreferences('user-1', [
      new Preference(NotificationType.MARKETING_EMAIL, Channel.EMAIL, false)
    ]);

    // Same update
    entity.updatePreference(new Preference(NotificationType.MARKETING_EMAIL, Channel.EMAIL, false));
    expect(entity.preferences).toHaveLength(1);
    expect(entity.preferences[0].enabled).toBe(false);

    // Toggle update
    entity.updatePreference(new Preference(NotificationType.MARKETING_EMAIL, Channel.EMAIL, true));
    expect(entity.preferences[0].enabled).toBe(true);

    // Add new
    entity.updatePreference(new Preference(NotificationType.TRANSACTIONAL_SMS, Channel.SMS, true));
    expect(entity.preferences).toHaveLength(2);
  });
});
