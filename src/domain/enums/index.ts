export enum NotificationType {
  TRANSACTIONAL_EMAIL = 'transactional_email',
  MARKETING_EMAIL = 'marketing_email',
  MARKETING_SMS = 'marketing_sms',
  TRANSACTIONAL_SMS = 'transactional_sms',
  MARKETING_PUSH = 'marketing_push',
  TRANSACTIONAL_PUSH = 'transactional_push',
}

export enum Channel {
  EMAIL = 'email',
  SMS = 'sms',
  PUSH = 'push',
  MESSENGER = 'messenger',
}

export enum Region {
  EU = 'EU',
  US = 'US',
  RU = 'RU',
  ASIA = 'ASIA',
}

export enum Decision {
  ALLOW = 'allow',
  DENY = 'deny',
}
