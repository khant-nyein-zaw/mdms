import { Test, TestingModule } from '@nestjs/testing';
import { of } from 'rxjs';
import {
  DELIVERY_TRACKING_PATTERNS,
  INGESTION_PATTERNS,
  NOTIFICATION_PATTERNS,
  PUBLIC_TRACKING_PATTERNS,
} from '@mdms/shared';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  let controller: HealthController;

  const mockClient = (service: string) => ({
    send: jest.fn().mockReturnValue(of({ ok: true, service })),
  });

  const deliveryTrackingClient = mockClient('delivery-tracking');
  const ingestionClient = mockClient('ingestion');
  const notificationClient = mockClient('notification');
  const publicTrackingClient = mockClient('public-tracking');

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: 'DELIVERY_TRACKING_SERVICE',
          useValue: deliveryTrackingClient,
        },
        { provide: 'INGESTION_SERVICE', useValue: ingestionClient },
        { provide: 'NOTIFICATION_SERVICE', useValue: notificationClient },
        { provide: 'PUBLIC_TRACKING_SERVICE', useValue: publicTrackingClient },
      ],
    }).compile();

    controller = module.get(HealthController);
  });

  it('pings ingestion with the shared pattern and returns the reply', async () => {
    await expect(controller.checkIngestion()).resolves.toEqual({
      ok: true,
      service: 'ingestion',
    });
    expect(ingestionClient.send).toHaveBeenCalledWith(
      INGESTION_PATTERNS.PING,
      {},
    );
  });

  it('pings delivery-tracking with the shared pattern and returns the reply', async () => {
    await expect(controller.checkDeliveryTracking()).resolves.toEqual({
      ok: true,
      service: 'delivery-tracking',
    });
    expect(deliveryTrackingClient.send).toHaveBeenCalledWith(
      DELIVERY_TRACKING_PATTERNS.PING,
      {},
    );
  });

  it('pings notification with the shared pattern and returns the reply', async () => {
    await expect(controller.checkNotification()).resolves.toEqual({
      ok: true,
      service: 'notification',
    });
    expect(notificationClient.send).toHaveBeenCalledWith(
      NOTIFICATION_PATTERNS.PING,
      {},
    );
  });

  it('pings public-tracking with the shared pattern and returns the reply', async () => {
    await expect(controller.checkPublicTracking()).resolves.toEqual({
      ok: true,
      service: 'public-tracking',
    });
    expect(publicTrackingClient.send).toHaveBeenCalledWith(
      PUBLIC_TRACKING_PATTERNS.PING,
      {},
    );
  });
});
