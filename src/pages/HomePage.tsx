import React, { useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import type { AppTab, Plant, PlantLocationWithPlant, PlantStatus } from '../types/database';
import { useGardenData } from '../hooks/useGardenData';
import { MapView } from '../components/MapView';
import { LibraryView } from '../components/LibraryView';
import { ProfileView } from '../components/ProfileView';
import { BottomNav } from '../components/BottomNav';
import { PlantDetailSheet } from '../components/PlantDetailSheet';
import { AddLocationModal } from '../components/AddLocationModal';
import { NewSpeciesModal } from '../components/NewSpeciesModal';

interface HomePageProps {
  user: User;
  isDark: boolean;
  onToggleTheme: () => void;
  onSignOut: () => Promise<void>;
}

export const HomePage: React.FC<HomePageProps> = ({
  user,
  isDark,
  onToggleTheme,
  onSignOut,
}) => {
  const {
    plants,
    locations,
    plantsWithCounts,
    totalCount,
    loading,
    error,
    refresh,
    createPlant,
    createLocation,
    updateLocationStatus,
  } = useGardenData(true);

  const [activeTab, setActiveTab] = useState<AppTab>('map');
  const [selectedSpeciesFilter, setSelectedSpeciesFilter] = useState<string | null>(null);
  const [selectedLocationId, setSelectedLocationId] = useState<string | null>(null);
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);
  const [isNewSpeciesOpen, setIsNewSpeciesOpen] = useState(false);
  const [newlyCreatedPlantId, setNewlyCreatedPlantId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 3200);
  };

  const selectedLocation: PlantLocationWithPlant | null = useMemo(
    () => locations.find((loc) => loc.id === selectedLocationId) ?? null,
    [locations, selectedLocationId]
  );

  const userContributionsCount = useMemo(
    () => locations.filter((loc) => loc.created_by === user.id).length,
    [locations, user.id]
  );

  const handleSelectSpeciesOnMap = (plant: Plant) => {
    setSelectedSpeciesFilter(plant.id);
    setActiveTab('map');
    showToast(`Mostrando puntos de ${plant.name} en el mapa`);
  };

  const handleUpdateStatus = async (locationId: string, nextStatus: PlantStatus) => {
    await updateLocationStatus(locationId, nextStatus);
    showToast(`Estado actualizado a "${nextStatus}"`);
  };

  const handleCreateLocation = async (input: {
    plant_id: string;
    latitude: number;
    longitude: number;
    status: PlantStatus;
    notes?: string;
  }) => {
    const created = await createLocation(input);
    setSelectedSpeciesFilter(null);
    setSelectedLocationId(created.id);
    setActiveTab('map');
    showToast('¡Nueva planta guardada en el Jardín Secreto!');
  };

  const handleCreatePlant = async (input: { name: string; description: string }) => {
    const created = await createPlant(input);
    setNewlyCreatedPlantId(created.id);
    showToast(`Especie "${created.name}" añadida a la biblioteca`);
    return created;
  };

  return (
    <div className="h-screen w-full flex flex-col bg-background text-on-background overflow-hidden">
      {/* Banner de error de datos si falla la red o RLS */}
      {error && (
        <div className="z-[520] bg-error-container text-on-error-container border-b-2 border-error px-4 py-2 text-body-sm flex items-center justify-between gap-2">
          <span>Error cargando el jardín: {error}</span>
          <button
            type="button"
            onClick={refresh}
            className="font-label underline shrink-0"
          >
            Reintentar
          </button>
        </div>
      )}

      {/* Toast flotante */}
      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[600] px-4 py-2 rounded-full bg-inverse-surface text-inverse-on-surface border-2 border-on-surface font-label text-label-sm shadow-lg whitespace-nowrap">
          {toast}
        </div>
      )}

      {/* Vista principal según pestaña inferior */}
      <main className="flex-1 flex flex-col min-h-0">
        {activeTab === 'map' && (
          <MapView
            locations={locations}
            plants={plants}
            totalGlobalCount={totalCount}
            selectedSpeciesId={selectedSpeciesFilter}
            onSelectSpeciesFilter={setSelectedSpeciesFilter}
            selectedLocationId={selectedLocationId}
            onSelectLocation={(loc) => setSelectedLocationId(loc.id)}
            onOpenAddModal={() => {
              setNewlyCreatedPlantId(selectedSpeciesFilter);
              setIsAddLocationOpen(true);
            }}
            onRefresh={refresh}
            loading={loading}
          />
        )}

        {activeTab === 'library' && (
          <LibraryView
            plants={plantsWithCounts}
            totalGlobalCount={totalCount}
            onSelectSpeciesOnMap={handleSelectSpeciesOnMap}
            onOpenNewSpeciesModal={() => setIsNewSpeciesOpen(true)}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileView
            user={user}
            totalGlobalCount={totalCount}
            userContributionsCount={userContributionsCount}
            totalSpeciesCount={plants.length}
            isDark={isDark}
            onToggleTheme={onToggleTheme}
            onSignOut={onSignOut}
          />
        )}
      </main>

      {/* Navegación inferior Mobile-First */}
      <BottomNav
        activeTab={activeTab}
        onChangeTab={setActiveTab}
        totalPoints={totalCount}
        totalSpecies={plants.length}
      />

      {/* Bottom Sheet de detalle de planta seleccionada */}
      <PlantDetailSheet
        location={selectedLocation}
        onClose={() => setSelectedLocationId(null)}
        onUpdateStatus={handleUpdateStatus}
      />

      {/* Flujo en 4 pasos para agregar una planta geolocalizada */}
      <AddLocationModal
        isOpen={isAddLocationOpen}
        plants={plants}
        initialPlantId={newlyCreatedPlantId}
        onClose={() => setIsAddLocationOpen(false)}
        onCreateLocation={handleCreateLocation}
        onOpenNewSpeciesModal={() => setIsNewSpeciesOpen(true)}
      />

      {/* Modal para crear una nueva especie en el catálogo */}
      <NewSpeciesModal
        isOpen={isNewSpeciesOpen}
        onClose={() => setIsNewSpeciesOpen(false)}
        onCreatePlant={handleCreatePlant}
      />
    </div>
  );
};
