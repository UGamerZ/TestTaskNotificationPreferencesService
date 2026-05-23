import { NotificationType, Channel } from '../enums';

export class Preference {
  constructor(
    public readonly type: NotificationType,
    public readonly channel: Channel,
    public readonly enabled: boolean,
  ) {}

  equals(other: Preference): boolean {
    return this.type === other.type && this.channel === other.channel;
  }
}
