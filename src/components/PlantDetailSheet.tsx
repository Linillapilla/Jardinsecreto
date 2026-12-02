import React, { useState } from 'react';
import { Calendar, Droplets, MapPin, Navigation, Sparkles, Sprout, User, X } from 'lucide-react';
import type { PlantLocationWithPlant, PlantStatus } from '../types/database';
import { PLANT_STATUSES } from '../types/database';
import {
  formatAuthorLabel,
  formatShortDate,
  getGoogleMapsDirectionsUrl,
  getSpeciesEmoji,
  STATUS_META,
} from '../lib/plantVisuals';

interface PlantDetailSheetProps {
  location: PlantLocationWithPlant | null;
  onClose: () => void;
  onUpdateStatus: (locationId: string, newStatus: PlantStatus) => Promise<void>;
}

const StatusIcon: React.FC<{ status: PlantStatus; className?: string }> = ({
  status,
  className = 'w-4 h-4',
}) => {
  if (status === 'Diva') return <Sparkles className={className} />;
  if (status === 'Falta agua') return <Droplets className={className} />;
  return <Sprout className={className} />;
};

export const PlantDetailSheet: React.FC<PlantDetailSheetProps> = ({
  location,
  onClose,
  onUpdateStatus,
}) => {
  const [updatingStatus, setUpdatingStatus] = useState<PlantStatus | null>(null);
  const [updateError, setUpdateError] = useState<string | null>(null);

  if (!location) return null;

  const plantName = location.plant?.name ?? 'Planta aromática';
  const plantDescription = location.plant?.description ?? '';
  const currentMeta = STATUS_META[location.status];
  const directionsUrl = getGoogleMapsDirectionsUrl(location.latitude, location.longitude);

  const handleStatusChange = async (nextStatus: PlantStatus) => {
    if (nextStatus === location.status || updatingStatus) return;
    setUpdatingStatus(nextStatus);
    setUpdateError(null);
    try {
      await onUpdateStatus(location.id, nextStatus);
    } catch (err) {
      setUpdateError(
        err instanceof Error ? err.message : 'No se pudo actualizar el estado.'
      );
    } finally {
      setUpdatingStatus(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[500] flex items-end justify-center bg-black/40 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de ${plantName}`}
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest border-t-2 border-x-2 border-on-surface rounded-t-xl p-page-margin pb-safe space-y-gutter-md animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Indicador superior táctil del Bottom Sheet */}
        <div className="w-12 h-1.5 rounded-full bg-outline-variant mx-auto" />

        {/* Cabecera: Especie + Estado + Cerrar */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-lg bg-surface-variant border-2 border-on-surface flex items-center justify-center text-2xl shrink-0">
              {getSpeciesEmoji(plantName)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-headline-lg-mobile text-on-surface truncate">
                  {plantName}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border-2 font-label text-label-sm ${currentMeta.badgeClasses}`}
                >
                  <StatusIcon status={location.status} className="w-3.5 h-3.5" />
                  {location.status}
                </span>
              </div>
              {plantDescription && (
                <p className="font-body text-body-sm text-on-surface-variant line-clamp-2 mt-0.5">
                  {plantDescription}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface shrink-0"
            aria-label="Cerrar ficha"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Notas, coordenadas y registro colaborativo */}
        <div className="bg-surface-container-low border-2 border-outline-variant rounded-lg p-3 space-y-2">
          {location.notes ? (
            <p className="font-body text-body-md text-on-surface">
              “{location.notes}”
            </p>
          ) : (
            <p className="font-body text-body-sm text-outline italic">
              Sin notas de referencia adicionales.
            </p>
          )}

          <div className="pt-1 border-t border-outline-variant/60 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-on-surface-variant">
            <span className="inline-flex items-center gap-1 font-mono text-mono-sm">
              <MapPin className="w-3.5 h-3.5 text-primary" />
              {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
            </span>
            <span className="inline-flex items-center gap-1 font-body text-body-sm">
              <User className="w-3.5 h-3.5 text-secondary" />
              {formatAuthorLabel(location.created_by_email, location.created_by)}
            </span>
            <span className="inline-flex items-center gap-1 font-body text-body-sm">
              <Calendar className="w-3.5 h-3.5 text-tertiary" />
              {formatShortDate(location.created_at)}
            </span>
          </div>
        </div>

        {/* Actualizar estado en el sitio */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-on-surface">
              ¿Ya la cuidaste o viste cómo está? Actualiza su estado:
            </span>
          </div>

          {updateError && (
            <p className="text-body-sm text-error font-body">{updateError}</p>
          )}

          <div className="grid grid-cols-3 gap-2">
            {PLANT_STATUSES.map((st) => {
              const isCurrent = location.status === st;
              const isBusy = updatingStatus === st;
              const meta = STATUS_META[st];
              return (
                <button
                  key={st}
                  type="button"
                  disabled={Boolean(updatingStatus)}
                  onClick={() => handleStatusChange(st)}
                  className={`py-2.5 px-2 rounded-md border-2 font-label text-label-sm flex flex-col items-center justify-center gap-1 transition-all ${
                    isCurrent
                      ? `${meta.chipActiveClasses} border-b-4`
                      : 'bg-surface-container-lowest text-on-surface border-outline-variant hover:border-on-surface'
                  }`}
                >
                  <StatusIcon status={st} className="w-4 h-4" />
                  <span>{isBusy ? 'Guardando...' : st}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Botón principal "Cómo llegar" -> Google Maps gratis sin API key */}
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="stitch-btn-primary w-full"
        >
          <Navigation className="w-5 h-5" />
          <span>Cómo llegar con Google Maps</span>
        </a>
      </div>
    </div>
  );
};
