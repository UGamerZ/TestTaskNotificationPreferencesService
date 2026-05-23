import { DateTime } from 'luxon';
import { InvalidQuietHoursException } from '../exceptions';

export class QuietHours {
  constructor(
    public readonly start: string,
    public readonly end: string,
    public readonly timezone: string,
  ) {
    this.validate();
  }

  private validate() {
    const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!timeRegex.test(this.start) || !timeRegex.test(this.end)) {
      throw new InvalidQuietHoursException('Invalid time format. Use HH:mm');
    }
    if (!DateTime.local().setZone(this.timezone).isValid) {
      throw new InvalidQuietHoursException(`Invalid timezone: ${this.timezone}`);
    }
  }

  public isWithin(datetime: string): boolean {
    const dt = DateTime.fromISO(datetime).setZone(this.timezone);
    if (!dt.isValid) return false;
    
    const currentTime = dt.toFormat('HH:mm');

    if (this.start <= this.end) {
      return currentTime >= this.start && currentTime <= this.end;
    } else {
      return currentTime >= this.start || currentTime <= this.end;
    }
  }
}
