import { AnalyticsService } from '../modules/analytics/analytics.service';
import { ContactEntity, LeadStatus } from '../database/entities';
import { Repository } from 'typeorm';

const repo = <T>(countValue = 0) =>
  ({
    count: jest.fn().mockResolvedValue(countValue)
  }) as T;

describe('AnalyticsService (unit)', () => {
  it('calcula métricas de dashboard', async () => {
    const contactRepository = {
      count: jest.fn().mockImplementation((query?: { where?: { leadStatus?: LeadStatus } }) => {
        if (!query?.where?.leadStatus) {
          return Promise.resolve(100);
        }

        if (query.where.leadStatus === LeadStatus.CONTACTED) {
          return Promise.resolve(40);
        }

        if (query.where.leadStatus === LeadStatus.QUALIFIED) {
          return Promise.resolve(25);
        }

        return Promise.resolve(0);
      })
    } as Partial<Repository<ContactEntity>> as Repository<ContactEntity>;

    const service = new AnalyticsService(
      repo<Repository<any>>(0),
      repo<Repository<any>>(0),
      contactRepository,
      repo<Repository<any>>(40),
      repo<Repository<any>>(500),
      repo<Repository<any>>(20),
      repo<Repository<any>>(6),
      repo<Repository<any>>(3)
    );

    const dashboard = await service.dashboard();

    expect(dashboard.leadsImported).toBe(100);
    expect(dashboard.leadsContacted).toBe(40);
    expect(dashboard.leadsQualified).toBe(25);
    expect(dashboard.conversations).toBe(40);
    expect(dashboard.messages).toBe(500);
    expect(dashboard.meetingsScheduled).toBe(20);
    expect(dashboard.campaigns).toBe(6);
    expect(dashboard.humanTasksPending).toBe(3);
  });
});
