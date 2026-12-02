import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Crosshair,
  Droplets,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import type { Plant, PlantStatus } from '../types/database';
import { PLANT_STATUSES } from '../types/database';
import {
  createDraggablePinIcon,
  getSpeciesEmoji,
  STATUS_META,
} from '../lib/plantVisuals';

interface AddLocationModalProps {
  isOpen: boolean;
  plants: Plant[];
  initialPlantId?: string | null;
  onClose: () => void;
  onCreateLocation: (input: {
    plant_id: string;
    latitude: number;
    longitude: number;
    status: PlantStatus;
    notes?: string;
  }) => Promise<unknown>;
  onOpenNewSpeciesModal: () => void;
}

const FALLBACK_COORDS: [number, number] = [4.6533, -74.0836];

const MiniMapSync: React.FC<{
  coords: [number, number];
  onPickCoords: (coords: [number, number]) => void;
}> = ({ coords, onPickCoords }) => {
  const map = useMap();

  useEffect(() => {
    map.setView(coords, map.getZoom());
  }, [coords, map]);

  useMapEvents({
    click(e) {
      onPickCoords([e.latlng.lat, e.latlng.lng]);
    },
  });

  return null;
};

export const AddLocationModal: React.FC<AddLocationModalProps> = ({
  isOpen,
  plants,
  initialPlantId,
  onClose,
  onCreateLocation,
  onOpenNewSpeciesModal,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedPlantId, setSelectedPlantId] = useState<string>('');
  const [speciesSearch, setSpeciesSearch] = useState('');
  const [coords, setCoords] = useState<[number, number] | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [status, setStatus] = useState<PlantStatus>('Diva');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const markerRef = useRef<L.Marker | null>(null);
  const draggableIcon = useMemo(() => createDraggablePinIcon(), []);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setSelectedPlantId(initialPlantId ?? plants[0]?.id ?? '');
      setSpeciesSearch('');
      setStatus('Diva');
      setNotes('');
      setGpsError(null);
      setSubmitError(null);
    }
  }, [isOpen, initialPlantId]);

  useEffect(() => {
    if (initialPlantId) {
      setSelectedPlantId(initialPlantId);
    }
  }, [initialPlantId]);

  const filteredPlants = useMemo(() => {
    const q = speciesSearch.trim().toLowerCase();
    if (!q) return plants;
    return plants.filter((p) => p.name.toLowerCase().includes(q));
  }, [plants, speciesSearch]);

  const selectedPlant = useMemo(
    () => plants.find((p) => p.id === selectedPlantId) ?? null,
    [plants, selectedPlantId]
  );

  if (!isOpen) return null;

  const captureGps = () => {
    if (!navigator.geolocation) {
      setGpsError('Tu navegador no soporta GPS. Toca o arrastra el pin en el mapa.');
      if (!coords) setCoords(FALLBACK_COORDS);
      return;
    }

    setGpsLoading(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords([pos.coords.latitude, pos.coords.longitude]);
        setGpsLoading(false);
      },
      () => {
        setGpsError(
          'No pudimos obtener el GPS automático. Ajusta el pin manualmente arrastrándolo en el mapa.'
        );
        if (!coords) setCoords(FALLBACK_COORDS);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSave = async () => {
    if (!selectedPlantId || !coords) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      await onCreateLocation({
        plant_id: selectedPlantId,
        latitude: coords[0],
        longitude: coords[1],
        status,
        notes,
      });
      onClose();
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'No pudimos guardar el punto.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const canAdvanceFromStep1 = Boolean(selectedPlantId);
  const canAdvanceFromStep2 = Boolean(coords);

  return (
    <div
      className="fixed inset-0 z-[550] flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-[1px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Agregar planta al mapa"
    >
      <div
        className="w-full max-w-md max-h-[92vh] flex flex-col bg-surface-container-lowest border-2 border-b-4 border-on-surface rounded-t-xl sm:rounded-xl overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera fija con progreso de 4 pasos */}
        <div className="p-page-margin border-b-2 border-outline-variant space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className="font-pixel text-pixel-sm text-primary">
                PASO {step} DE 4
              </span>
              <h2 className="font-display text-headline-lg-mobile text-on-surface leading-tight">
                {step === 1 && 'Elige la especie'}
                {step === 2 && 'Ubicación en el mapa'}
                {step === 3 && 'Estado de la planta'}
                {step === 4 && 'Notas y confirmar'}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface"
              aria-label="Cerrar asistente"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Barra de progreso */}
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((num) => (
              <div
                key={num}
                className={`h-2 rounded-full border border-on-surface transition-colors ${
                  num <= step ? 'bg-primary' : 'bg-surface-container'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Contenido scrollable del paso actual */}
        <div className="flex-1 overflow-y-auto p-page-margin space-y-gutter-md">
          {/* PASO 1: Seleccionar especie o crear nueva */}
          {step === 1 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-outline absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={speciesSearch}
                    onChange={(e) => setSpeciesSearch(e.target.value)}
                    placeholder="Buscar planta..."
                    className="stitch-input pl-9 py-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={onOpenNewSpeciesModal}
                  className="stitch-btn-secondary py-2 px-3 text-label-sm shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Crear</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {filteredPlants.map((plant) => {
                  const active = selectedPlantId === plant.id;
                  return (
                    <button
                      key={plant.id}
                      type="button"
                      onClick={() => setSelectedPlantId(plant.id)}
                      className={`p-3 rounded-lg border-2 text-left flex items-center gap-2.5 transition-all ${
                        active
                          ? 'bg-primary-container text-on-primary-container border-on-surface border-b-4'
                          : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-on-surface'
                      }`}
                    >
                      <span className="text-xl shrink-0">{getSpeciesEmoji(plant.name)}</span>
                      <span className="font-label text-label-lg truncate">{plant.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* PASO 2: Capturar GPS + arrastrar pin manualmente */}
          {step === 2 && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={captureGps}
                disabled={gpsLoading}
                className="stitch-btn-secondary w-full"
              >
                <Crosshair className={`w-5 h-5 ${gpsLoading ? 'animate-spin' : ''}`} />
                <span>
                  {gpsLoading
                    ? 'Obteniendo coordenadas GPS...'
                    : 'Usar mi ubicación GPS actual'}
                </span>
              </button>

              {gpsError && (
                <p className="p-2.5 rounded-md bg-tertiary-container text-on-tertiary-container border border-on-surface text-body-sm">
                  {gpsError}
                </p>
              )}

              <div className="rounded-lg overflow-hidden border-2 border-on-surface h-56 relative">
                <MapContainer
                  center={coords ?? FALLBACK_COORDS}
                  zoom={17}
                  zoomControl={false}
                  className="w-full h-full"
                >
                  <TileLayer
                    attribution="&copy; OSM &copy; CARTO"
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                  />
                  <MiniMapSync
                    coords={coords ?? FALLBACK_COORDS}
                    onPickCoords={(next) => setCoords(next)}
                  />
                  <Marker
                    draggable
                    position={coords ?? FALLBACK_COORDS}
                    icon={draggableIcon}
                    ref={markerRef}
                    eventHandlers={{
                      dragend: () => {
                        const marker = markerRef.current;
                        if (marker) {
                          const pos = marker.getLatLng();
                          setCoords([pos.lat, pos.lng]);
                        }
                      },
                    }}
                  />
                </MapContainer>
              </div>

              <div className="flex items-center justify-between gap-2 bg-surface-container-low border border-outline-variant rounded-md px-3 py-2">
                <span className="font-body text-body-sm text-on-surface-variant">
                  Arrastra el pin o toca el mapa para ajustar con precisión.
                </span>
                {coords && (
                  <span className="font-mono text-mono-sm text-primary shrink-0">
                    {coords[0].toFixed(4)}, {coords[1].toFixed(4)}
                  </span>
                )}
              </div>

              {!coords && (
                <button
                  type="button"
                  onClick={() => setCoords(FALLBACK_COORDS)}
                  className="w-full py-2 font-label text-label-sm text-secondary underline"
                >
                  O elegir ubicación manualmente en el mapa
                </button>
              )}
            </div>
          )}

          {/* PASO 3: Estado actual de la planta */}
          {step === 3 && (
            <div className="space-y-2.5">
              {PLANT_STATUSES.map((st) => {
                const active = status === st;
                const meta = STATUS_META[st];
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatus(st)}
                    className={`w-full p-3.5 rounded-lg border-2 flex items-center justify-between gap-3 text-left transition-all ${
                      active
                        ? `${meta.chipActiveClasses} border-b-4`
                        : 'bg-surface-container-low text-on-surface border-outline-variant hover:border-on-surface'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-md bg-surface-container-lowest text-on-surface border-2 border-on-surface flex items-center justify-center shrink-0">
                        {st === 'Diva' && <Sparkles className="w-5 h-5 text-light-primary" />}
                        {st === 'Falta agua' && <Droplets className="w-5 h-5 text-light-secondary" />}
                        {st === 'Falta abono' && <Sprout className="w-5 h-5 text-light-tertiary" />}
                      </div>
                      <div>
                        <div className="font-display text-title-md">{meta.label}</div>
                        <div className="font-body text-body-sm opacity-90">{meta.subtitle}</div>
                      </div>
                    </div>
                    {active && <Check className="w-5 h-5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}

          {/* PASO 4: Notas breves opcionales + resumen */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="location-notes" className="block font-label text-label-sm text-on-surface">
                  Notas o referencia del lugar (opcional)
                </label>
                <textarea
                  id="location-notes"
                  rows={3}
                  maxLength={220}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder='Ej. "Junto al muro de ladrillo", "En el parque de la esquina"'
                  className="stitch-input resize-none"
                />
              </div>

              <div className="stitch-card-soft p-3.5 space-y-2">
                <div className="font-label text-label-sm text-on-surface-variant">
                  Resumen del registro
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-title-md text-on-surface flex items-center gap-2">
                    <span>{getSpeciesEmoji(selectedPlant?.name ?? '')}</span>
                    {selectedPlant?.name ?? 'Especie'}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border-2 font-label text-label-sm ${STATUS_META[status].badgeClasses}`}
                  >
                    {status}
                  </span>
                </div>
                {coords && (
                  <div className="font-mono text-mono-sm text-on-surface-variant flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary" />
                    {coords[0].toFixed(5)}, {coords[1].toFixed(5)}
                  </div>
                )}
              </div>

              {submitError && (
                <div className="p-3 rounded-md bg-error-container text-on-error-container border-2 border-error text-body-sm">
                  {submitError}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer de navegación entre pasos */}
        <div className="p-page-margin pb-safe border-t-2 border-outline-variant bg-surface-container-low flex items-center gap-2">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
              className="stitch-btn-surface"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Atrás</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="stitch-btn-surface"
            >
              Cancelar
            </button>
          )}

          {step < 4 ? (
            <button
              type="button"
              disabled={
                (step === 1 && !canAdvanceFromStep1) ||
                (step === 2 && !canAdvanceFromStep2)
              }
              onClick={() => {
                if (step === 1 && !coords) {
                  // Precarga sugerencia de GPS al pasar al paso 2
                  captureGps();
                }
                setStep((prev) => (prev + 1) as 1 | 2 | 3 | 4);
              }}
              className="stitch-btn-primary flex-1"
            >
              <span>Continuar</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting || !coords || !selectedPlantId}
              onClick={handleSave}
              className="stitch-btn-primary flex-1"
            >
              <Check className="w-4 h-4" />
              <span>{submitting ? 'Guardando...' : 'Guardar en el jardín'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
