export class DomainException extends Error {
  constructor(public readonly message: string) {
    super(message);
    this.name = 'DomainException';
  }
}

export class InvalidQuietHoursException extends DomainException {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidQuietHoursException';
  }
}

export class UserPreferencesNotFoundException extends DomainException {
  constructor(userId: string) {
    super(`Preferences for user ${userId} not found`);
    this.name = 'UserPreferencesNotFoundException';
  }
}
