export type FarmerProfile = {
  id: string;
  userId: string;
  farmName: string | null;
  region: string | null;
  zone: string | null;
  woreda: string | null;
  kebele: string | null;
  farmSizeHectares: string | null;
  crops: string[];
  createdAt?: string;
  updatedAt?: string;
};

export type Farm = {
  id: string;
  farmerProfileId: string;
  name: string;
  region: string | null;
  zone: string | null;
  woreda: string | null;
  kebele: string | null;
  sizeHectares: string | number;
  latitude: string | number | null;
  longitude: string | number | null;
  crops: string[];
  createdAt: string;
  updatedAt: string;
};

export type FarmInput = {
  name: string;
  region?: string;
  zone?: string;
  woreda?: string;
  kebele?: string;
  sizeHectares: number;
  latitude?: number;
  longitude?: number;
  crops?: string[];
};
