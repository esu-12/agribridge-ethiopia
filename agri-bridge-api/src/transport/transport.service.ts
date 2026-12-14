import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, IsNull, Repository } from 'typeorm';

import { UserRole } from '../users/entities/user.entity';
import { User } from '../users/entities/user.entity';

import { CreateTransportProviderDto } from './dto/create-transport-provider.dto';
import { UpdateTransportProviderDto } from './dto/update-transport-provider.dto';
import { TransportProvider } from './entities/transport-provider.entity';

import { DeliveryRequest, DeliveryRequestStatus } from './entities/delivery-request.entity';
import { CreateDeliveryRequestDto } from './dto/create-delivery-request.dto';
import { UpdateDeliveryRequestStatusDto } from './dto/update-delivery-request-status.dto';

@Injectable()
export class TransportService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(TransportProvider)
    private readonly providersRepository: Repository<TransportProvider>,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(DeliveryRequest)
    private readonly deliveryRequestsRepository: Repository<DeliveryRequest>,
  ) {}

  async create(
    userId: string,
    dto: CreateTransportProviderDto,
  ): Promise<TransportProvider> {
    const user = await this.usersRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.roles.includes(UserRole.TRANSPORT_PROVIDER)) {
      throw new ForbiddenException(
        'Only transport providers can register a transport profile',
      );
    }

    const existingProvider = await this.providersRepository.findOne({
      where: [
        { userId },
        { vehicleRegistration: dto.vehicleRegistration },
      ],
    });

    if (existingProvider) {
      throw new ConflictException(
        'A transport profile or vehicle registration already exists',
      );
    }

    const provider = this.providersRepository.create({
      vehicleType: dto.vehicleType,
      vehicleRegistration: dto.vehicleRegistration,
      capacityTons: dto.capacityTons.toString(),
      serviceRegions: dto.serviceRegions,
      userId,
      isAvailable: true,
    });

    return this.providersRepository.save(provider);
  }

  async findMyProfile(userId: string): Promise<TransportProvider> {
    const provider = await this.providersRepository.findOne({
      where: { userId },
    });

    if (!provider) {
      throw new NotFoundException('Transport provider profile not found');
    }

    return provider;
  }

  async findAvailableProviders(): Promise<TransportProvider[]> {
    return this.providersRepository.find({
      where: { isAvailable: true },
      select: {
        id: true,
        vehicleType: true,
        capacityTons: true,
        serviceRegions: true,
        isAvailable: true,
        createdAt: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async update(
    userId: string,
    dto: UpdateTransportProviderDto,
  ): Promise<TransportProvider> {
    const provider = await this.findMyProfile(userId);

    if (
      dto.vehicleRegistration &&
      dto.vehicleRegistration !== provider.vehicleRegistration
    ) {
      const duplicate = await this.providersRepository.findOne({
        where: { vehicleRegistration: dto.vehicleRegistration },
      });

      if (duplicate) {
        throw new ConflictException('Vehicle registration already exists');
      }
    }

    Object.assign(provider, {
      ...(dto.vehicleType !== undefined && {
        vehicleType: dto.vehicleType,
      }),
      ...(dto.vehicleRegistration !== undefined && {
        vehicleRegistration: dto.vehicleRegistration,
      }),
      ...(dto.capacityTons !== undefined && {
        capacityTons: dto.capacityTons.toString(),
      }),
      ...(dto.serviceRegions !== undefined && {
        serviceRegions: dto.serviceRegions,
      }),
    });

    return this.providersRepository.save(provider);
  }

async updateAvailability(
  userId: string,
  isAvailable: boolean,
): Promise<TransportProvider> {
  return this.dataSource.transaction(async (manager) => {
    const providersRepository = manager.getRepository(TransportProvider);
    const requestsRepository = manager.getRepository(DeliveryRequest);

    const provider = await providersRepository.findOne({
      where: { userId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!provider) {
      throw new NotFoundException('Transport provider profile not found');
    }

    if (isAvailable) {
      const activeDelivery = await requestsRepository.findOne({
        where: {
          transportProviderId: provider.id,
          status: In([
            DeliveryRequestStatus.ACCEPTED,
            DeliveryRequestStatus.PICKED_UP,
            DeliveryRequestStatus.IN_TRANSIT,
          ]),
        },
      });

      if (activeDelivery) {
        throw new ConflictException(
          'You cannot become available while a delivery is in progress',
        );
      }
    }

    provider.isAvailable = isAvailable;

    return providersRepository.save(provider);
  });
}

  async createDeliveryRequest(
    requesterId: string,
    dto: CreateDeliveryRequestDto,
  ): Promise<DeliveryRequest> {
    const requestedPickupAt = new Date(dto.requestedPickupAt);

    if (requestedPickupAt <= new Date()) {
      throw new BadRequestException(
        'Pickup date must be in the future',
      );
    }

    const request = this.deliveryRequestsRepository.create({
      requesterId,
      cargoDescription: dto.cargoDescription,
      quantityTons: dto.quantityTons.toString(),
      pickupRegion: dto.pickupRegion,
      pickupZone: dto.pickupZone ?? null,
      pickupAddress: dto.pickupAddress ?? null,
      destinationRegion: dto.destinationRegion,
      destinationZone: dto.destinationZone ?? null,
      destinationAddress: dto.destinationAddress ?? null,
      requestedPickupAt,
      agreedPrice: null,
      currency: 'ETB',
      notes: dto.notes ?? null,
      status: DeliveryRequestStatus.REQUESTED,
      transportProviderId: null,
    });

    return this.deliveryRequestsRepository.save(request);
  }

  async findMyDeliveryRequests(
    requesterId: string,
  ): Promise<DeliveryRequest[]> {
    return this.deliveryRequestsRepository.find({
      where: { requesterId },
      relations: {
        transportProvider: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findAvailableDeliveryRequests(): Promise<DeliveryRequest[]> {
    return this.deliveryRequestsRepository.find({
      where: {
        status: DeliveryRequestStatus.REQUESTED,
        transportProviderId: IsNull(),
      },
      order: {
        requestedPickupAt: 'ASC',
      },
    });
  }

  async findAssignedDeliveryRequests(
  userId: string,
): Promise<DeliveryRequest[]> {
    const provider = await this.findMyProfile(userId);

    return this.deliveryRequestsRepository.find({
      where: {
        transportProviderId: provider.id,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }

async updateDeliveryRequestStatus(
  userId: string,
  requestId: string,
  dto: UpdateDeliveryRequestStatusDto,
): Promise<DeliveryRequest> {
  return this.dataSource.transaction(async (manager) => {
    const providersRepository = manager.getRepository(TransportProvider);
    const requestsRepository = manager.getRepository(DeliveryRequest);

    // Lock the provider to prevent simultaneous assignments.
    const provider = await providersRepository.findOne({
      where: { userId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!provider) {
      throw new NotFoundException('Transport provider profile not found');
    }

    // Lock the delivery request to prevent double acceptance.
    const request = await requestsRepository.findOne({
      where: { id: requestId },
      lock: { mode: 'pessimistic_write' },
    });

    if (!request) {
      throw new NotFoundException('Delivery request not found');
    }

    if (request.status === DeliveryRequestStatus.REQUESTED) {
      if (dto.status !== DeliveryRequestStatus.ACCEPTED) {
        throw new BadRequestException(
          'A new delivery request can only be accepted',
        );
      }

      if (!provider.isAvailable) {
        throw new ConflictException(
          'Your transport profile is currently unavailable',
        );
      }

      if (Number(provider.capacityTons) < Number(request.quantityTons)) {
        throw new BadRequestException(
          'Your vehicle capacity is insufficient for this delivery',
        );
      }

      const servesPickupRegion = provider.serviceRegions.some(
        (region) =>
          region.toLowerCase() === request.pickupRegion.toLowerCase(),
      );

      if (!servesPickupRegion) {
        throw new ForbiddenException(
          'Your service regions do not include this pickup region',
        );
      }

      request.transportProviderId = provider.id;
      request.status = DeliveryRequestStatus.ACCEPTED;

      if (dto.agreedPrice !== undefined) {
        request.agreedPrice = dto.agreedPrice.toString();
      }

      provider.isAvailable = false;

      await providersRepository.save(provider);
      return requestsRepository.save(request);
    }

    if (request.transportProviderId !== provider.id) {
      throw new ForbiddenException(
        'You are not assigned to this delivery request',
      );
    }

    if (dto.agreedPrice !== undefined) {
      throw new BadRequestException(
        'Agreed price can only be provided when accepting a request',
      );
    }

    const allowedTransitions: Partial<
      Record<DeliveryRequestStatus, DeliveryRequestStatus>
    > = {
      [DeliveryRequestStatus.ACCEPTED]: DeliveryRequestStatus.PICKED_UP,
      [DeliveryRequestStatus.PICKED_UP]: DeliveryRequestStatus.IN_TRANSIT,
      [DeliveryRequestStatus.IN_TRANSIT]: DeliveryRequestStatus.DELIVERED,
    };

    if (allowedTransitions[request.status] !== dto.status) {
      throw new BadRequestException(
        'Invalid delivery status transition',
      );
    }

    request.status = dto.status;

    if (dto.status === DeliveryRequestStatus.DELIVERED) {
      provider.isAvailable = true;
      await providersRepository.save(provider);
    }

    return requestsRepository.save(request);
  });
}

async cancelDeliveryRequest(
  requesterId: string,
  requestId: string,
): Promise<DeliveryRequest> {
  const request = await this.deliveryRequestsRepository.findOne({
    where: {
      id: requestId,
      requesterId,
    },
  });

  if (!request) {
    throw new NotFoundException('Delivery request not found');
  }

  if (request.status !== DeliveryRequestStatus.REQUESTED) {
    throw new ConflictException(
      'Only unassigned delivery requests can be cancelled',
    );
  }

  request.status = DeliveryRequestStatus.CANCELLED;

  return this.deliveryRequestsRepository.save(request);
}
}
