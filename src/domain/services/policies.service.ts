import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GlobalPolicySchema } from '../../infrastructure/persistence/entities/schemas';
import { GlobalPolicy } from '../entities/global-policy.entity';
import { Decision, NotificationType, Channel, Region } from '../enums';

@Injectable()
export class PoliciesService {
  private cachedPolicies: GlobalPolicy[] | null = null;
  private lastFetch: number = 0;
  private readonly CACHE_TTL = 60_000; // 1 minute

  constructor(
    @InjectRepository(GlobalPolicySchema)
    private readonly repo: Repository<GlobalPolicySchema>,
  ) {}

  async getPolicies(): Promise<GlobalPolicy[]> {
    const now = Date.now();
    
    if (this.cachedPolicies && (now - this.lastFetch < this.CACHE_TTL)) {
      return this.cachedPolicies;
    }

    const data = await this.repo.find();
    this.cachedPolicies = data.map(p => new GlobalPolicy(
      p.id,
      p.action as Decision.DENY,
      p.reason,
      p.type as NotificationType,
      p.channel as Channel,
      p.region as Region
    ));
    this.lastFetch = now;
    
    return this.cachedPolicies;
  }

  // Метод для инвалидации кэша при обновлении политик (если потребуется)
  invalidateCache() {
    this.cachedPolicies = null;
  }
}
