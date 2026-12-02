import React, { useMemo, useState } from 'react';
import { BookOpen, MapPin, Plus, Search, Sparkles } from 'lucide-react';
import type { Plant, PlantWithCount } from '../types/database';
import { getSpeciesEmoji } from '../lib/plantVisuals';

interface LibraryViewProps {
  plants: PlantWithCount[];
  totalGlobalCount: number;
  onSelectSpeciesOnMap: (plant: Plant) => void;
  onOpenNewSpeciesModal: () => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  plants,
  totalGlobalCount,
  onSelectSpeciesOnMap,
  onOpenNewSpeciesModal,
}) => {
  const [query, setQuery] = useState('');

  const filteredPlants = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return plants;
    return plants.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }, [plants, query]);

  return (
    <div className="flex-1 overflow-y-auto bg-background px-page-margin pt-4 pb-28">
      <div className="max-w-2xl mx-auto space-y-gutter-md">
        {/* Cabecera */}
        <header className="stitch-card p-gutter-md flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-lg bg-lilac-container text-on-lilac-container border-2 border-on-surface flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-headline-lg-mobile text-on-surface leading-tight">
                Biblioteca Aromática
              </h1>
              <p className="font-body text-body-sm text-on-surface-variant">
                {plants.length} especies · {totalGlobalCount} puntos en el jardín
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenNewSpeciesModal}
            className="stitch-btn-secondary py-2 px-3 text-label-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva</span>
          </button>
        </header>

        {/* Buscador */}
        <div className="relative">
          <Search className="w-4 h-4 text-outline absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar especie o uso tradicional (ej. Ruda, digestiva...)"
            className="stitch-input pl-10"
          />
        </div>

        {/* Lista de especies */}
        {filteredPlants.length === 0 ? (
          <div className="stitch-card-soft p-6 text-center space-y-3">
            <Sparkles className="w-8 h-8 text-secondary mx-auto" />
            <p className="font-title text-title-md text-on-surface">
              No encontramos esa especie en el catálogo
            </p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Puedes agregarla ahora mismo para que toda la comunidad pueda geolocalizarla.
            </p>
            <button
              type="button"
              onClick={onOpenNewSpeciesModal}
              className="stitch-btn-secondary mx-auto"
            >
              <Plus className="w-4 h-4" />
              Crear nueva especie
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredPlants.map((plant) => (
              <article
                key={plant.id}
                className="stitch-card p-3.5 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-lg bg-surface-variant border-2 border-on-surface flex items-center justify-center text-2xl shrink-0">
                    {getSpeciesEmoji(plant.name)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-title-md text-on-surface truncate">
                        {plant.name}
                      </h2>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-deep-indigo-container text-on-deep-indigo-container border border-on-surface font-pixel text-pixel-sm shrink-0">
                        {plant.locationCount}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant mt-1 line-clamp-3">
                      {plant.description || 'Planta aromática comunitaria registrada en Jardín Secreto.'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectSpeciesOnMap(plant)}
                  className="w-full py-2 px-3 rounded-md bg-surface-container-low hover:bg-surface-variant border-2 border-on-surface font-label text-label-sm text-on-surface flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  <span>
                    {plant.locationCount > 0
                      ? `Ver ${plant.locationCount} ${
                          plant.locationCount === 1 ? 'punto' : 'puntos'
                        } en el mapa`
                      : 'Filtrar en el mapa'}
                  </span>
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
