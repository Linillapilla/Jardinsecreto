import React, { useState } from 'react';
import { BookPlus, Sparkles, X } from 'lucide-react';
import type { Plant } from '../types/database';

interface NewSpeciesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreatePlant: (input: { name: string; description: string }) => Promise<Plant>;
  onCreated?: (plant: Plant) => void;
}

export const NewSpeciesModal: React.FC<NewSpeciesModalProps> = ({
  isOpen,
  onClose,
  onCreatePlant,
  onCreated,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError('Escribe el nombre de la planta aromática.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreatePlant({
        name: name.trim(),
        description: description.trim(),
      });
      setName('');
      setDescription('');
      onCreated?.(created);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la especie.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[650] flex items-end sm:items-center justify-center bg-black/45 p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Agregar nueva especie aromática"
    >
      <div
        className="w-full max-w-md bg-surface-container-lowest border-2 border-b-4 border-on-surface rounded-t-xl sm:rounded-xl p-page-margin pb-safe space-y-gutter-md animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-md bg-lilac-container text-on-lilac-container border-2 border-on-surface flex items-center justify-center">
              <BookPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-headline-md text-on-surface leading-tight">
                Nueva especie aromática
              </h2>
              <p className="font-body text-body-sm text-on-surface-variant">
                Se sumará al catálogo colaborativo al instante.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-md bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface"
            aria-label="Cerrar modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-error-container text-on-error-container border-2 border-error text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-gutter-md">
          <div className="space-y-1.5">
            <label htmlFor="species-name" className="block font-label text-label-sm text-on-surface">
              Nombre común de la planta *
            </label>
            <input
              id="species-name"
              type="text"
              required
              maxLength={60}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej. Albahaca morada, Manzanilla, Tomillo..."
              className="stitch-input"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="species-desc" className="block font-label text-label-sm text-on-surface">
              Descripción breve o uso tradicional
            </label>
            <textarea
              id="species-desc"
              rows={3}
              maxLength={240}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ej. Aroma dulce y fresco; ideal para infusiones digestivas, salsas y atraer abejas."
              className="stitch-input resize-none"
            />
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="stitch-btn-surface flex-1"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="stitch-btn-secondary flex-1"
            >
              <Sparkles className="w-4 h-4" />
              {submitting ? 'Guardando...' : 'Guardar especie'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
