import { Preference } from '../values/preference.vo';
import { QuietHours } from '../values/quiet-hours.vo';

export class UserPreferences {
  constructor(
    public readonly userId: string,
    private _preferences: Preference[],
    private _quietHours?: QuietHours,
  ) {}

  get preferences(): readonly Preference[] {
    return this._preferences;
  }

  get quietHours(): QuietHours | undefined {
    return this._quietHours;
  }

  updatePreference(newPref: Preference) {
    const index = this._preferences.findIndex(p => p.type === newPref.type && p.channel === newPref.channel);
    if (index !== -1) {
      this._preferences[index] = newPref;
    } else {
      this._preferences.push(newPref);
    }
  }

  setQuietHours(qh: QuietHours) {
    this._quietHours = qh;
  }
}
