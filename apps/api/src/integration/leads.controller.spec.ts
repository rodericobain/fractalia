import { Test } from '@nestjs/testing';
import { LeadsController } from '../modules/leads/leads.controller';
import { LeadsService } from '../modules/leads/leads.service';

describe('LeadsController (integration)', () => {
  it('delegates list to service', async () => {
    const serviceMock = {
      list: jest.fn().mockResolvedValue([{ id: 'lead-1' }])
    };

    const moduleRef = await Test.createTestingModule({
      controllers: [LeadsController],
      providers: [{ provide: LeadsService, useValue: serviceMock }]
    }).compile();

    const controller = moduleRef.get(LeadsController);
    const response = await controller.list();

    expect(serviceMock.list).toHaveBeenCalledTimes(1);
    expect(response).toEqual([{ id: 'lead-1' }]);
  });
});
