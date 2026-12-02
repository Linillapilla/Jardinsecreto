import { useCallback, useEffect, useMemo, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Plant,
  PlantLocation,
  PlantLocationWithPlant,
  PlantStatus,
  PlantWithCount,
} from '../types/database';

export interface CreatePlantInput {
  name: string;
  description: string;
}

export interface CreateLocationInput {
  plant_id: string;
  latitude: number;
  longitude: number;
  status: PlantStatus;
  notes?: string;
}

export function useGardenData(enabled: boolean) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [locations, setLocations] = useState<PlantLocation[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!enabled || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    setError(null);
    try {
      const [plantsRes, locationsRes] = await Promise.all([
        supabase.from('plants').select('*').order('name', { ascending: true }),
        supabase
          .from('plant_locations')
          .select('*')
          .order('created_at', { ascending: false }),
      ]);

      if (plantsRes.error) throw plantsRes.error;
      if (locationsRes.error) throw locationsRes.error;

      setPlants((plantsRes.data as Plant[]) ?? []);
      setLocations((locationsRes.data as PlantLocation[]) ?? []);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'No pudimos cargar el jardín desde Supabase.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    if (!enabled || !isSupabaseConfigured) return;

    const channel = supabase
      .channel('jardin-secreto-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'plants' },
        () => {
          fetchAll();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'plant_locations' },
        () => {
          fetchAll();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, fetchAll]);

  const plantsById = useMemo(() => {
    const map = new Map<string, Plant>();
    for (const plant of plants) {
      map.set(plant.id, plant);
    }
    return map;
  }, [plants]);

  const enrichedLocations: PlantLocationWithPlant[] = useMemo(() => {
    return locations.map((loc) => ({
      ...loc,
      plant: plantsById.get(loc.plant_id) ?? null,
    }));
  }, [locations, plantsById]);

  const plantsWithCounts: PlantWithCount[] = useMemo(() => {
    const counts = new Map<string, number>();
    for (const loc of locations) {
      counts.set(loc.plant_id, (counts.get(loc.plant_id) ?? 0) + 1);
    }
    return plants.map((plant) => ({
      ...plant,
      locationCount: counts.get(plant.id) ?? 0,
    }));
  }, [plants, locations]);

  const createPlant = useCallback(
    async (input: CreatePlantInput): Promise<Plant> => {
      const cleanName = input.name.trim();
      const cleanDesc = input.description.trim();
      const { data, error: insertError } = await supabase
        .from('plants')
        .insert({
          name: cleanName,
          description: cleanDesc,
        })
        .select('*')
        .single();

      if (insertError) {
        if (insertError.code === '23505') {
          throw new Error(`La especie "${cleanName}" ya existe en la biblioteca.`);
        }
        throw new Error(insertError.message);
      }

      const created = data as Plant;
      setPlants((prev) =>
        [...prev, created].sort((a, b) => a.name.localeCompare(b.name, 'es'))
      );
      return created;
    },
    []
  );

  const createLocation = useCallback(
    async (input: CreateLocationInput): Promise<PlantLocation> => {
      const { data, error: insertError } = await supabase
        .from('plant_locations')
        .insert({
          plant_id: input.plant_id,
          latitude: input.latitude,
          longitude: input.longitude,
          status: input.status,
          notes: input.notes?.trim() ?? '',
        })
        .select('*')
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      const created = data as PlantLocation;
      setLocations((prev) => [created, ...prev]);
      return created;
    },
    []
  );

  const updateLocationStatus = useCallback(
    async (locationId: string, status: PlantStatus): Promise<PlantLocation> => {
      const { data, error: updateError } = await supabase
        .from('plant_locations')
        .update({ status })
        .eq('id', locationId)
        .select('*')
        .single();

      if (updateError) {
        throw new Error(updateError.message);
      }

      const updated = data as PlantLocation;
      setLocations((prev) =>
        prev.map((item) => (item.id === locationId ? updated : item))
      );
      return updated;
    },
    []
  );

  return {
    plants,
    locations: enrichedLocations,
    plantsWithCounts,
    totalCount: locations.length,
    loading,
    error,
    refresh: fetchAll,
    createPlant,
    createLocation,
    updateLocationStatus,
  };
}
