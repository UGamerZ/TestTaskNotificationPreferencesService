import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export interface PreferenceData {
  type: string;
  channel: string;
  enabled: boolean;
}

export interface QuietHoursData {
  start: string;
  end: string;
  timezone: string;
}

@Entity('user_preferences')
export class UserPreferenceSchema {
  @PrimaryColumn()
  userId!: string;

  @Column('jsonb')
  preferences!: PreferenceData[];

  @Column('jsonb', { nullable: true })
  quietHours?: QuietHoursData;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}

@Entity('global_policies')
export class GlobalPolicySchema {
  @PrimaryColumn('uuid')
  id!: string;

  @Column({ nullable: true })
  type!: string;

  @Column({ nullable: true })
  channel!: string;

  @Column({ nullable: true })
  region!: string;

  @Column()
  action!: string;

  @Column()
  reason!: string;
}
