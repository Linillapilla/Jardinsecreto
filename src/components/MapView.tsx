import React, { useEffect, useMemo, useState } from 'react';
import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, TileLayer, useMap } from 'react-leaflet';
import { Crosshair, Filter, Layers, Plus, RefreshCw, Sparkles, X } from 'lucide-react';
import type { Plant, PlantLocationWithPlant, PlantStatus } from '../types/database';
import { PLANT_STATUSES } from '../types/database';
import { createPlantPinIcon, getSpeciesEmoji, STATUS_META } from '../lib/plantVisuals';
import { BrandMark } from './BrandMark';

interface MapViewProps {
  locations: PlantLocationWithPlant[];
  plants: Plant[];
  totalGlobalCount: number;
  selectedSpeciesId: string | null;
  onSelectSpeciesFilter: (plantId: string | null) => void;
  selectedLocationId: string | null;
  onSelectLocation: (location: PlantLocationWithPlant) => void;
  onOpenAddModal: () => void;
  onRefresh: () => void;
  loading: boolean;
}

// Coordenada inicial amigable (Bogotá por defecto si aún no hay GPS ni puntos)
const DEFAULT_CENTER: [number, number] = [4.6533, -74.0836];

interface MapControllerProps {
  centerTarget: [number, number] | null;
  locations: PlantLocationWithPlant[];
  hasFittedOnce: boolean;
  onFitted: () => void;
}

const MapController: React.FC<MapControllerProps> = ({
  centerTarget,
  locations,
  hasFittedOnce,
  onFitted,
}) => {
  const map = useMap();

  useEffect(() => {
    if (centerTarget) {
      map.flyTo(centerTarget, 16, { duration: 0.7 });
    }
  }, [centerTarget, map]);

  useEffect(() => {
    if (!hasFittedOnce && locations.length > 0 && !centerTarget) {
      if (locations.length === 1) {
        map.setView([locations[0].latitude, locations[0].longitude], 15);
      } else {
        const bounds = L.latLngBounds(
          locations.map((loc) => [loc.latitude, loc.longitude] as [number, number])
        );
        map.fitBounds(bounds, { padding: [56, 56], maxZoom: 16 });
      }
      onFitted();
    }
  }, [locations, hasFittedOnce, centerTarget, map, onFitted]);

  return null;
};

export const MapView: React.FC<MapViewProps> = ({
  locations,
  plants,
  totalGlobalCount,
  selectedSpeciesId,
  onSelectSpeciesFilter,
  selectedLocationId,
  onSelectLocation,
  onOpenAddModal,
  onRefresh,
  loading,
}) => {
  const [statusFilter, setStatusFilter] = useState<PlantStatus | null>(null);
  const [tileMode, setTileMode] = useState<'carto' | 'osm'>('carto');
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [centerTarget, setCenterTarget] = useState<[number, number] | null>(null);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsNotice, setGpsNotice] = useState<string | null>(null);
  const [hasFittedOnce, setHasFittedOnce] = useState(false);

  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      if (selectedSpeciesId && loc.plant_id !== selectedSpeciesId) return false;
      if (statusFilter && loc.status !== statusFilter) return false;
      return true;
    });
  }, [locations, selectedSpeciesId, statusFilter]);

  const activeSpecies = useMemo(
    () => plants.find((p) => p.id === selectedSpeciesId) ?? null,
    [plants, selectedSpeciesId]
  );

  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      setGpsNotice('Tu navegador no soporta geolocalización GPS.');
      return;
    }
    setGpsBusy(true);
    setGpsNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserCoords(coords);
        setCenterTarget(coords);
        setGpsBusy(false);
      },
      () => {
        setGpsNotice('Activa el permiso de ubicación para centrar el mapa en tu posición.');
        setGpsBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="relative w-full h-full flex-1 overflow-hidden">
      {/* Mapa Full-Screen Leaflet */}
      <MapContainer
        center={DEFAULT_CENTER}
        zoom={13}
        zoomControl={false}
        className="w-full h-full"
      >
        {tileMode === 'carto' ? (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
          />
        ) : (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
        )}

        <MapController
          centerTarget={centerTarget}
          locations={filteredLocations}
          hasFittedOnce={hasFittedOnce}
          onFitted={() => setHasFittedOnce(true)}
        />

        {userCoords && (
          <CircleMarker
            center={userCoords}
            radius={9}
            pathOptions={{
              color: '#191B23',
              weight: 2.5,
              fillColor: '#7031D9',
              fillOpacity: 0.9,
            }}
          />
        )}

        {filteredLocations.map((loc) => {
          const plantName = loc.plant?.name ?? 'Aromática';
          const icon = createPlantPinIcon(
            loc.status,
            plantName,
            loc.id === selectedLocationId
          );

          return (
            <Marker
              key={loc.id}
              position={[loc.latitude, loc.longitude]}
              icon={icon}
              eventHandlers={{
                click: () => onSelectLocation(loc),
              }}
            />
          );
        })}
      </MapContainer>

      {/* HUD Superior Flotante: Título + Contador Global + Filtros */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-[400] p-page-margin pt-3 flex flex-col gap-2 max-w-2xl mx-auto">
        <div className="pointer-events-auto stitch-card px-3.5 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandMark size="sm" />
            <div className="min-w-0">
              <h1 className="font-display text-headline-md text-on-surface leading-tight truncate">
                Jardín Secreto
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant truncate">
                {activeSpecies
                  ? `Filtrando: ${activeSpecies.name}`
                  : 'Mapa colaborativo vivo'}
              </p>
            </div>
          </div>

          {/* Contador Global en tiempo real */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="px-3 py-1.5 rounded-md bg-lilac-container text-on-lilac-container border-2 border-on-surface flex items-center gap-2"
              title="Conteo total de plantas registradas en el repositorio"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <div className="text-right leading-none">
                <div className="font-pixel text-pixel-lg leading-none">
                  {totalGlobalCount}
                </div>
                <div className="font-label text-[10px] uppercase tracking-wider opacity-85">
                  {totalGlobalCount === 1 ? 'Planta' : 'Plantas'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onRefresh}
              className="w-10 h-10 rounded-md bg-surface-container-low border-2 border-on-surface flex items-center justify-center text-on-surface hover:bg-surface-container active:scale-95 transition-all"
              title="Actualizar puntos"
              aria-label="Actualizar puntos del mapa"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Fila de filtros rápidos por especie y estado */}
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {selectedSpeciesId && (
            <button
              type="button"
              onClick={() => onSelectSpeciesFilter(null)}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-secondary text-on-secondary border-2 border-on-surface font-label text-label-sm shadow-sm"
            >
              <X className="w-3.5 h-3.5" />
              {activeSpecies?.name ?? 'Especie'} ({filteredLocations.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => setStatusFilter(null)}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border-2 border-on-surface font-label text-label-sm transition-all ${
              statusFilter === null && !selectedSpeciesId
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container-lowest text-on-surface'
            }`}
          >
            <Filter className="w-3 h-3" />
            Todas ({locations.length})
          </button>

          {PLANT_STATUSES.map((st) => {
            const active = statusFilter === st;
            const meta = STATUS_META[st];
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(active ? null : st)}
                className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border-2 border-on-surface font-label text-label-sm transition-all ${
                  active
                    ? meta.chipActiveClasses
                    : 'bg-surface-container-lowest text-on-surface'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full border border-on-surface"
                  style={{ backgroundColor: meta.pinColor }}
                />
                {st}
              </button>
            );
          })}

          {plants.slice(0, 8).map((plant) => {
            const active = selectedSpeciesId === plant.id;
            if (active) return null;
            return (
              <button
                key={plant.id}
                type="button"
                onClick={() => onSelectSpeciesFilter(plant.id)}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-surface-container-lowest text-on-surface border-2 border-outline-variant hover:border-on-surface font-label text-label-sm transition-all"
              >
                <span>{getSpeciesEmoji(plant.name)}</span>
                {plant.name}
              </button>
            );
          })}
        </div>

        {gpsNotice && (
          <div className="pointer-events-auto p-2.5 rounded-md bg-tertiary-container text-on-tertiary-container border-2 border-on-surface font-body text-body-sm flex items-center justify-between gap-2">
            <span>{gpsNotice}</span>
            <button
              type="button"
              onClick={() => setGpsNotice(null)}
              aria-label="Cerrar aviso"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Controles flotantes laterales: Capas + Mi Ubicación */}
      <div className="absolute right-page-margin bottom-24 z-[400] flex flex-col gap-2.5">
        <button
          type="button"
          onClick={() => setTileMode((prev) => (prev === 'carto' ? 'osm' : 'carto'))}
          className="w-12 h-12 rounded-lg bg-surface-container-lowest border-2 border-b-4 border-on-surface flex items-center justify-center text-on-surface active:translate-y-0.5 active:border-b-2 transition-all"
          title={
            tileMode === 'carto'
              ? 'Cambiar a mapa OpenStreetMap clásico'
              : 'Cambiar a mapa CartoDB Positron'
          }
          aria-label="Cambiar estilo de mapa"
        >
          <Layers className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleLocateMe}
          disabled={gpsBusy}
          className="w-12 h-12 rounded-lg bg-deep-indigo-container text-on-deep-indigo-container border-2 border-b-4 border-on-surface flex items-center justify-center active:translate-y-0.5 active:border-b-2 transition-all"
          title="Ir a mi ubicación GPS actual"
          aria-label="Centrar en mi ubicación actual"
        >
          <Crosshair className={`w-5 h-5 ${gpsBusy ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Botón flotante de acción principal (+ Agregar planta al mapa) */}
      <div className="absolute left-page-margin bottom-24 z-[400]">
        <button
          type="button"
          onClick={onOpenAddModal}
          className="stitch-btn-primary rounded-xl px-4 py-3.5 shadow-lg"
        >
          <Plus className="w-5 h-5 stroke-[2.75]" />
          <span>Agregar planta al mapa</span>
        </button>
      </div>
    </div>
  );
};
