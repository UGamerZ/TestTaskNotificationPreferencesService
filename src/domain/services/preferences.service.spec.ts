import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { PreferencesService } from './preferences.service';
import { UserPreferenceSchema } from '../../infrastructure/persistence/entities/schemas';
import { Preference } from '../values/preference.vo';
import { NotificationType, Channel } from '../enums';

describe('PreferencesService', () => {
  let service: PreferencesService;
  let repo: any;

  beforeEach(async () => {
    repo = {
      findOneBy: jest.fn(),
      create: jest.fn(x => x),
      save: jest.fn(x => x),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PreferencesService,
        {
          provide: getRepositoryToken(UserPreferenceSchema),
          useValue: repo,
        },
      ],
    }).compile();

    service = module.get<PreferencesService>(PreferencesService);
  });

  it('should return default preferences for new user', async () => {
    repo.findOneBy.mockResolvedValue(null);
    const result = await service.getPreferences('new-user');
    expect(result.preferences).toHaveLength(6);
    expect(result.preferences[0].type).toBe(NotificationType.TRANSACTIONAL_EMAIL);
  });

  it('should be idempotent on updates', async () => {
    const existing = {
      userId: 'user-1',
      preferences: [{ type: NotificationType.MARKETING_EMAIL, channel: Channel.EMAIL, enabled: false }],
    };
    repo.findOneBy.mockResolvedValue(existing);

    const updatePref = new Preference(NotificationType.MARKETING_EMAIL, Channel.EMAIL, false);
    
    await service.updatePreferences('user-1', {
      preferences: [updatePref],
    });

    // Verify logic inside UserPreferences entity (idempotency)
    const result = await service.getPreferences('user-1');
    expect(result.preferences).toHaveLength(1);
    expect(result.preferences[0].enabled).toBe(false);
  });
});
