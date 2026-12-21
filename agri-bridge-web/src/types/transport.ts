export type VehicleType =
  | "TRUCK"
  | "ISUZU"
  | "TRACTOR"
  | "PICKUP"
  | "REFRIGERATED_TRUCK"
  | "OTHER";

export type DeliveryRequestStatus =
  | "REQUESTED"
  | "ACCEPTED"
  | "PICKED_UP"
  | "IN_TRANSIT"
  | "DELIVERED"
  | "REJECTED"
  | "CANCELLED";

export interface TransportProvider {
  id: string;
  userId: string;
  vehicleType: VehicleType;
  vehicleRegistration: string;
  capacityTons: number | string;
  serviceRegions: string[];
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryRequest {
  id: string;
  requesterId: string;
  transportProviderId: string | null;
  cargoDescription: string;
  quantityTons: number | string;
  pickupRegion: string;
  pickupZone: string | null;
  pickupAddress: string | null;
  destinationRegion: string;
  destinationZone: string | null;
  destinationAddress: string | null;
  requestedPickupAt: string;
  agreedPrice: number | string | null;
  currency: string;
  notes: string | null;
  status: DeliveryRequestStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDeliveryRequestInput {
  cargoDescription: string;
  quantityTons: number;
  pickupRegion: string;
  pickupZone?: string;
  pickupAddress?: string;
  destinationRegion: string;
  destinationZone?: string;
  destinationAddress?: string;
  requestedPickupAt: string;
  notes?: string;
}

export interface CreateTransportProviderInput {
  vehicleType: VehicleType;
  vehicleRegistration: string;
  capacityTons: number;
  serviceRegions: string[];
}

export interface UpdateDeliveryRequestStatusInput {
  status: DeliveryRequestStatus;
  agreedPrice?: number;
}

export interface UpdateTransportAvailabilityInput {
  isAvailable: boolean;
}
