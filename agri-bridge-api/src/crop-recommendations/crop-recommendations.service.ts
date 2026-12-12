
import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CropRecommendationQueryDto } from './dto/crop-recommendation-query.dto';
import { CROP_PROFILES } from './data/crop-profiles';
import { CropProfile } from './interfaces/crop-profile.interface';

export interface CropRecommendation {
  crop: CropProfile;
  suitabilityScore: number;
  suitability: string;
  reasons: string[];
  limitations: string[];
}

@Injectable()
export class CropRecommendationsService {
  findAllCrops(): CropProfile[] {
    return CROP_PROFILES;
  }

  findCropById(id: string): CropProfile {
    const crop = CROP_PROFILES.find(
      (item) => item.id === id.toLowerCase(),
    );

    if (!crop) {
      throw new NotFoundException('Crop profile not found');
    }

    return crop;
  }

  analyzeConditions(
    conditions: CropRecommendationQueryDto,
  ): {
    region: string;
    recommendations: CropRecommendation[];
    message: string;
    disclaimer: string;
  } {
    const recommendations = CROP_PROFILES.map((crop) =>
      this.calculateSuitability(crop, conditions),
    )
      .filter((item) => item.suitabilityScore > 0)
      .sort(
        (a, b) => b.suitabilityScore - a.suitabilityScore,
      );

    return {
      region: conditions.region,
      recommendations,
      message:
        recommendations.length > 0
          ? 'Crop screening completed successfully.'
          : 'No suitable crop candidates were identified using the supplied conditions.',
      disclaimer:
        'These are preliminary rules-based screening results, not planting instructions or guaranteed yield predictions. Consult a qualified local agricultural expert and consider soil tests, seasonal forecasts, seed variety, pests, and local recommendations.',
    };
  }

  private calculateSuitability(
    crop: CropProfile,
    conditions: CropRecommendationQueryDto,
  ): CropRecommendation {
    let score = 0;
    const reasons: string[] = [];
    const limitations: string[] = [];

    // Rainfall: 25 points
    if (
      conditions.expectedRainfallMm >= crop.minRainfallMm &&
      conditions.expectedRainfallMm <= crop.maxRainfallMm
    ) {
      score += 25;
      reasons.push('Expected rainfall is within the screening range.');
    } else {
      limitations.push('Expected rainfall is outside the screening range.');
    }

    // Temperature: 20 points
    if (
      conditions.averageTemperatureC >= crop.minTemperatureC &&
      conditions.averageTemperatureC <= crop.maxTemperatureC
    ) {
      score += 20;
      reasons.push('Average temperature is within the screening range.');
    } else {
      limitations.push('Average temperature is outside the screening range.');
    }

    // Soil pH: 20 points
    if (
      conditions.soilPh >= crop.minSoilPh &&
      conditions.soilPh <= crop.maxSoilPh
    ) {
      score += 20;
      reasons.push('Soil pH is within the screening range.');
    } else {
      limitations.push('Soil pH is outside the screening range.');
    }

    // Soil type: 15 points
    if (crop.soilTypes.includes(conditions.soilType)) {
      score += 15;
      reasons.push('Soil type is compatible with the crop profile.');
    } else {
      limitations.push('Soil type is not listed as preferred.');
    }

    // Altitude: 20 points
    if (
      conditions.altitudeMeters >= crop.minAltitudeMeters &&
      conditions.altitudeMeters <= crop.maxAltitudeMeters
    ) {
      score += 20;
      reasons.push('Altitude is within the screening range.');
    } else {
      limitations.push('Altitude is outside the screening range.');
    }

    // Irrigation consideration
    if (
      crop.irrigationRecommended &&
      !conditions.irrigationAvailable
    ) {
      limitations.push('Irrigation may be needed for this crop.');
    }

    let suitability = 'LOW';

    if (score >= 85) {
      suitability = 'HIGH';
    } else if (score >= 65) {
      suitability = 'MODERATE';
    }

    return {
      crop,
      suitabilityScore: score,
      suitability,
      reasons,
      limitations,
    };
  }
}
