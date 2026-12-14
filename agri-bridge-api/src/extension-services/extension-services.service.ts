
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  ExtensionRequest,
  ExtensionRequestStatus,
} from './entities/extension-request.entity';
import { CreateExtensionRequestDto } from './dto/create-extension-request.dto';
import { RespondExtensionRequestDto } from './dto/respond-extension-request.dto';

@Injectable()
export class ExtensionServicesService {
  constructor(
    @InjectRepository(ExtensionRequest)
    private readonly requestsRepository: Repository<ExtensionRequest>,
  ) {}

  async create(
    farmerId: string,
    dto: CreateExtensionRequestDto,
  ): Promise<ExtensionRequest> {
    const request = this.requestsRepository.create({
      category: dto.category,
      subject: dto.subject,
      description: dto.description,
      ...(dto.region !== undefined && { region: dto.region }),
      ...(dto.zone !== undefined && { zone: dto.zone }),
      farmerId,
      expertId: null,
      status: ExtensionRequestStatus.SUBMITTED,
      expertResponse: null,
      answeredAt: null,
    });

    return this.requestsRepository.save(request);
  }

  async findMyRequests(farmerId: string): Promise<ExtensionRequest[]> {
    return this.requestsRepository.find({
      where: { farmerId },
      relations: {
        expert: true,
      },
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(): Promise<ExtensionRequest[]> {
    return this.requestsRepository.find({
      relations: {
        farmer: true,
        expert: true,
      },
      order: { createdAt: 'ASC' },
    });
  }

  async assignToSelf(
    expertId: string,
    requestId: string,
  ): Promise<ExtensionRequest> {
    const request = await this.requestsRepository.findOne({
      where: { id: requestId },
    });

    if (!request) {
      throw new NotFoundException('Extension request not found');
    }

    if (request.status !== ExtensionRequestStatus.SUBMITTED) {
      throw new BadRequestException(
        'Only submitted requests can be assigned',
      );
    }

    request.expertId = expertId;
    request.status = ExtensionRequestStatus.UNDER_REVIEW;

    return this.requestsRepository.save(request);
  }

  async respond(
    expertId: string,
    requestId: string,
    dto: RespondExtensionRequestDto,
  ): Promise<ExtensionRequest> {
    const request = await this.requestsRepository.findOne({
      where: {
        id: requestId,
        expertId,
      },
    });

    if (!request) {
      throw new NotFoundException('Assigned extension request not found');
    }

    if (request.status !== ExtensionRequestStatus.UNDER_REVIEW) {
      throw new BadRequestException(
        'Only requests under review can be updated',
      );
    }

    if (
      dto.status !== ExtensionRequestStatus.ANSWERED &&
      dto.status !== ExtensionRequestStatus.UNDER_REVIEW
    ) {
      throw new BadRequestException(
        'Experts can only keep a request under review or mark it answered',
      );
    }

    if (dto.status === ExtensionRequestStatus.ANSWERED) {
      if (!dto.expertResponse?.trim()) {
        throw new BadRequestException(
          'An expert response is required when answering a request',
        );
      }

      request.expertResponse = dto.expertResponse.trim();
      request.answeredAt = new Date();
    }

    request.status = dto.status;

    return this.requestsRepository.save(request);
  }

  async closeByFarmer(
    farmerId: string,
    requestId: string,
  ): Promise<ExtensionRequest> {
    const request = await this.requestsRepository.findOne({
      where: {
        id: requestId,
        farmerId,
      },
    });

    if (!request) {
      throw new NotFoundException('Extension request not found');
    }

    if (request.status !== ExtensionRequestStatus.ANSWERED) {
      throw new BadRequestException(
        'Only answered requests can be closed',
      );
    }

    request.status = ExtensionRequestStatus.CLOSED;

    return this.requestsRepository.save(request);
  }
}
