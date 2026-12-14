
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import {
  CropReport,
  CropReportStatus,
} from './entities/crop-report.entity';
import { CreateCropReportDto } from './dto/create-crop-report.dto';
import { ReviewCropReportDto } from './dto/review-crop-report.dto';

@Injectable()
export class CropReportsService {
  constructor(
    @InjectRepository(CropReport)
    private readonly cropReportsRepository: Repository<CropReport>,
  ) {}

  async create(
    farmerId: string,
    dto: CreateCropReportDto,
  ): Promise<CropReport> {
    const report = this.cropReportsRepository.create({
      cropName: dto.cropName,
      type: dto.type,
      suspectedIssue: dto.suspectedIssue,
      symptoms: dto.symptoms,
      ...(dto.severity !== undefined && { severity: dto.severity }),
      region: dto.region,
      ...(dto.zone !== undefined && { zone: dto.zone }),
      ...(dto.woreda !== undefined && { woreda: dto.woreda }),
      farmerId,
      latitude:
        dto.latitude !== undefined ? String(dto.latitude) : null,
      longitude:
        dto.longitude !== undefined ? String(dto.longitude) : null,
      status: CropReportStatus.SUBMITTED,
    });

    return this.cropReportsRepository.save(report);
  }

  async findMyReports(farmerId: string): Promise<CropReport[]> {
    return this.cropReportsRepository.find({
      where: { farmerId },
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(): Promise<CropReport[]> {
    return this.cropReportsRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findById(id: string): Promise<CropReport> {
    const report = await this.cropReportsRepository.findOne({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException('Crop report not found');
    }

    return report;
  }

  async review(
    id: string,
    reviewerId: string,
    dto: ReviewCropReportDto,
  ): Promise<CropReport> {
    const report = await this.findById(id);

    Object.assign(report, {
      ...(dto.status !== undefined && { status: dto.status }),
      ...(dto.expertRecommendation !== undefined && {
        expertRecommendation: dto.expertRecommendation,
      }),
      reviewedById: reviewerId,
    });

    return this.cropReportsRepository.save(report);
  }
}
