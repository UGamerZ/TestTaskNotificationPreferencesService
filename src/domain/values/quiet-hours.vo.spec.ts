import { QuietHours } from './quiet-hours.vo';
import { InvalidQuietHoursException } from '../exceptions';

describe('QuietHours Value Object', () => {
  it('should create a valid quiet hours object', () => {
    const qh = new QuietHours('22:00', '08:00', 'Europe/Moscow');
    expect(qh.start).toBe('22:00');
    expect(qh.end).toBe('08:00');
  });

  it('should throw InvalidQuietHoursException for invalid time format', () => {
    expect(() => new QuietHours('22-00', '08:00', 'UTC')).toThrow(InvalidQuietHoursException);
  });

  it('should throw InvalidQuietHoursException for invalid timezone', () => {
    expect(() => new QuietHours('22:00', '08:00', 'Invalid/Tz')).toThrow(InvalidQuietHoursException);
  });

  it('should correctly detect within range (same day)', () => {
    const qh = new QuietHours('10:00', '12:00', 'UTC');
    expect(qh.isWithin('2024-01-01T11:00:00Z')).toBe(true);
    expect(qh.isWithin('2024-01-01T09:00:00Z')).toBe(false);
  });

  it('should correctly detect within range (overnight)', () => {
    const qh = new QuietHours('22:00', '08:00', 'UTC');
    expect(qh.isWithin('2024-01-01T23:00:00Z')).toBe(true);
    expect(qh.isWithin('2024-01-01T05:00:00Z')).toBe(true);
    expect(qh.isWithin('2024-01-01T12:00:00Z')).toBe(false);
  });
});
