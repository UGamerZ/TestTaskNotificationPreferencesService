import { Region, NotificationType, Channel } from '../enums';

export class GlobalPolicy {
  constructor(
    public readonly id: string,
    public readonly action: 'deny',
    public readonly reason: string,
    public readonly type?: NotificationType,
    public readonly channel?: Channel,
    public readonly region?: Region,
  ) {}

  matches(notificationType: string, channel: string, region: string): boolean {
    const matchType = !this.type || this.type === notificationType;
    const matchChannel = !this.channel || this.channel === channel;
    const matchRegion = !this.region || this.region === region;
    return matchType && matchChannel && matchRegion;
  }
}
