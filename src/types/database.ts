export type PlantStatus = 'Diva' | 'Falta agua' | 'Falta abono';

export const PLANT_STATUSES: PlantStatus[] = ['Diva', 'Falta agua', 'Falta abono'];

export interface Plant {
  id: string;
  name: string;
  description: string;
  created_by: string | null;
  created_at: string;
}

export interface PlantLocation {
  id: string;
  plant_id: string;
  latitude: number;
  longitude: number;
  status: PlantStatus;
  notes: string | null;
  created_by: string | null;
  created_by_email: string | null;
  created_at: string;
  updated_at?: string;
}

export interface PlantLocationWithPlant extends PlantLocation {
  plant: Plant | null;
}

export interface PlantWithCount extends Plant {
  locationCount: number;
}

export type AppTab = 'map' | 'library' | 'profile';
