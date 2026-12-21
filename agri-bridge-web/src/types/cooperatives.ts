export type MembershipStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "LEFT";

export interface Cooperative {
  id: string;
  name: string;
  registrationNumber: string;
  description: string | null;
  region: string;
  zone: string | null;
  woreda: string | null;
  kebele: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  createdById: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CooperativeMembership {
  id: string;
  cooperativeId: string;
  farmerId: string;
  status: MembershipStatus;
  joinedAt: string | null;
  notes: string | null;
  cooperative?: Cooperative;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCooperativeInput {
  name: string;
  registrationNumber: string;
  description?: string;
  region: string;
  zone?: string;
  woreda?: string;
  kebele?: string;
  contactPhone?: string;
  contactEmail?: string;
}

export interface CreateMembershipInput {
  cooperativeId: string;
  notes?: string;
}

export interface ReviewMembershipInput {
  status: "APPROVED" | "REJECTED";
  notes?: string;
}
